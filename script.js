// Text and code shown for each table in the pipeline picture.
// The code comes from github.com/dawood1111/AWS_Company, shortened with "...".
const tables = {
  bronze: {
    what: "The raw records, stored as they arrive. The Silver table reads from here.",
    code: `df = spark.read.table(
    "dawood.aws_organization_schema.aws_organization_table"
)`,
  },
  silver: {
    what: "Labels each company by size, works out its age, extracts the website domain, splits the industry field, and removes duplicate rows.",
    code: `df.withColumn("Company Size", ...)
  .withColumn("Company Age",
      year(current_date()) - col("Founded"))
  .withColumn("Website", regexp_extract(...))
  .withColumn("Main_industry", trim(industry_parts[0]))
  ...
  .dropDuplicates(subset=["Index"])`,
  },
  top: {
    what: "The three largest industries in each country, ranked by total number of employees.",
    code: `.withColumn("Industry Rank", dense_rank().over(
    Window.partitionBy("Country")
          .orderBy(desc("Total Number of Employees"))))
.filter(col("industry rank") <= 3)`,
  },
  avg: {
    what: "Average company headcount in each country, marked as above or below the global average.",
    code: `avg_per_country = df \\
    .groupBy("Country") \\
    .agg(avg("Number of employees") ...)

avg_per_country.crossJoin(avg_globally)`,
  },
  pct: {
    what: "The share of all employees who work in each country.",
    code: `df.groupBy("Country")
  .agg(sum("Number of employees")
      .alias("Total Number of Employees"))`,
  },
  size: {
    what: "How many small, medium and enterprise companies each industry has.",
    code: `spark.read.table("aws_organization_silver")
    .groupBy("Main_industry")
    .pivot("Company Size")
    .count()`,
  },
};

const buttons = document.querySelectorAll("[data-t]");

function show(name) {
  document.getElementById("what").textContent = tables[name].what;
  document.getElementById("code").textContent = tables[name].code;
  buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === name));
}

buttons.forEach((b) => b.addEventListener("click", () => show(b.dataset.t)));
show("silver");
