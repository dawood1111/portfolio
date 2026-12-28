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

// Made-up companies. The functions below follow the same rules as the PySpark code,
// so the rows change here the way they change in the real pipeline.
const bronzeRows = [
  [1, "Company A", "Jordan", "Banking / Mortgage", 1998, 4200, "https://www.co-a.example/home"],
  [2, "Company B", "Jordan", "Textiles / Retail", 2011, 640, "http://co-b.example"],
  [2, "Company B", "Jordan", "Textiles / Retail", 2011, 640, "http://co-b.example"],
  [3, "Company C", "Spain", "Banking / Mortgage", 1985, 2100, "https://co-c.example/es"],
  [4, "Company D", "Spain", "Food / Beverages", 2004, 7900, "https://www.co-d.example"],
  [5, "Company E", "Chile", "Textiles / Retail", 2016, 1500, "http://www.co-e.example/shop"],
];

const silverRows = [...new Map(bronzeRows.map((row) => [row[0], row])).values()].map(
  ([, name, country, industry, founded, employees, website]) => ({
    name,
    country,
    employees,
    industry: industry.split("/")[0].trim(),
    size: employees <= 1000 ? "Small" : employees <= 3000 ? "Medium" : "Enterprise",
    age: new Date().getFullYear() - founded,
    website: website.match(/^https?:\/\/(?:www\.)?([^/]+)/)[1],
  })
);

const sum = (rows) => rows.reduce((total, row) => total + row.employees, 0);
const unique = (key) => [...new Set(silverRows.map((row) => row[key]))];
const inCountry = (country) => silverRows.filter((row) => row.country === country);

const examples = {
  bronze: {
    head: ["Index", "Name", "Country", "Industry", "Founded", "Number of employees", "Website"],
    rows: bronzeRows,
    mark: 2,
    note: "The marked row arrived twice. Silver keeps one.",
  },
  silver: {
    head: ["Name", "Country", "Main_industry", "Company Size", "Company Age", "Website"],
    rows: silverRows.map((r) => [r.name, r.country, r.industry, r.size, r.age, r.website]),
    note: "Six rows became five, with the size, age, industry and domain worked out.",
  },
  top: {
    head: ["Country", "Main_industry", "Total Number of Employees", "Industry Rank"],
    rows: unique("country").flatMap((country) =>
      inCountry(country)
        .sort((a, b) => b.employees - a.employees)
        .slice(0, 3)
        .map((r, i) => [country, r.industry, r.employees, i + 1])
    ),
    note: "Ranked inside each country, so every country starts again at 1.",
  },
  avg: {
    head: ["Country", "Average employees", "Global average", "Position"],
    rows: unique("country").map((country) => {
      const average = sum(inCountry(country)) / inCountry(country).length;
      const all = sum(silverRows) / silverRows.length;
      return [country, average, all, average > all ? "Above Average" : "Below Average"];
    }),
    note: "Each country is compared with the average of all companies.",
  },
  pct: {
    head: ["Country", "Total Number of Employees", "Percentage"],
    rows: unique("country").map((country) => [
      country,
      sum(inCountry(country)),
      `${((sum(inCountry(country)) / sum(silverRows)) * 100).toFixed(2)}%`,
    ]),
    note: "The percentages add up to 100.",
  },
  size: {
    head: ["Main_industry", "Enterprise", "Medium", "Small"],
    rows: unique("industry").map((industry) => [
      industry,
      ...["Enterprise", "Medium", "Small"].map(
        (size) => silverRows.filter((r) => r.industry === industry && r.size === size).length || ""
      ),
    ]),
    note: "One column for each company size. An empty cell means there are none.",
  },
};

function fillTable({ head, rows, mark }) {
  const line = (cells, tag) => {
    const tr = document.createElement("tr");
    cells.forEach((value, column) => {
      const cell = document.createElement(tag);
      const isAmount = typeof value === "number" && value >= 0;
      cell.textContent = isAmount && head[column] !== "Founded" ? value.toLocaleString("en-US") : value;
      if (isAmount) cell.className = "number";
      if (tag === "th") cell.scope = "col";
      tr.append(cell);
    });
    return tr;
  };
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");
  thead.append(line(head, "th"));
  rows.forEach((row, i) => {
    const tr = line(row, "td");
    if (i === mark) tr.className = "mark";
    tbody.append(tr);
  });
  document.getElementById("rows").replaceChildren(thead, tbody);
}

const buttons = document.querySelectorAll("[data-t]");

function show(name) {
  document.getElementById("what").textContent = tables[name].what;
  document.getElementById("code").textContent = tables[name].code;
  document.getElementById("note").textContent = examples[name].note;
  fillTable(examples[name]);
  stage.show(name);

  const names = Object.keys(tables);
  const next = names[(names.indexOf(name) + 1) % names.length];
  const label = document.querySelector(`[data-t="${next}"]`).textContent;
  document.getElementById("next").dataset.next = next;
  document.getElementById("next").textContent = next === "bronze" ? "Start again from Bronze" : `Next table: ${label}`;
  buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === name));
}

let touched = false;

function choose(name) {
  touched = true;
  show(name);
  // On a phone the picture can be off screen when a table is tapped.
  const box = document.getElementById("stage").getBoundingClientRect();
  if (box.top > innerHeight * 0.6 || box.bottom < innerHeight * 0.4) {
    document.getElementById("stage").scrollIntoView({ block: "center" });
  }
}

buttons.forEach((b) => b.addEventListener("click", () => choose(b.dataset.t)));
document.getElementById("next").addEventListener("click", (event) => choose(event.currentTarget.dataset.next));
show("bronze");

// The first time the picture is on screen, it cleans the raw rows by itself, once.
const seen = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    setTimeout(() => touched || show("silver"), 1400);
  },
  { threshold: 0.5 }
);
seen.observe(document.getElementById("stage"));

/* ---------- The chart at the top ---------- */

const bars = document.getElementById("bars");
stage.counts.forEach(({ country, count }) => {
  const bar = document.createElement("div");
  // Empty cells come first, so the full rows sit at the bottom.
  const spare = (5 - (count % 5)) % 5;
  for (let i = 0; i < count + spare; i++) {
    const square = document.createElement("i");
    if (i < spare) square.style.visibility = "hidden";
    bar.append(square);
  }
  const label = document.createElement("span");
  label.textContent = `${country}\n${count}`;
  bar.append(label);
  bars.append(bar);
});
bars.setAttribute("aria-label", stage.counts.map((c) => `${c.country} ${c.count}`).join(", "));

/* ---------- Example questions for Life Data ---------- */

const questions = {
  steps: {
    how: "The model writes this SQL:",
    sql: `SELECT sum(total) FROM health_daily
WHERE metric = 'steps'
  AND day >= CURRENT_DATE - 7`,
    answer: "You walked 48,210 steps.",
  },
  spent: {
    how: "The model writes this SQL:",
    sql: `SELECT sum(debit) FROM bank_transactions
WHERE date >= date_trunc('month', CURRENT_DATE)`,
    answer: "صرفت 312.500 دينار هذا الشهر.",
    arabic: true,
  },
  book: {
    how: "It finds the three closest sections in the book:",
    sql: `SELECT heading, pdf_page, text FROM book_chunks
ORDER BY embedding <=> question
LIMIT 3`,
    answer: "It ranks rows and leaves no gaps after a tie. The answer ends with the section and page.",
  },
};

const askButtons = document.querySelectorAll("[data-q]");

function ask(name) {
  const { how, sql, answer, arabic } = questions[name];
  const box = document.getElementById("answer");
  document.getElementById("how").textContent = how;
  document.getElementById("sql").textContent = sql;
  box.textContent = answer;
  box.lang = arabic ? "ar" : "en";
  box.dir = arabic ? "rtl" : "ltr";
  askButtons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.q === name));
}

askButtons.forEach((b) => b.addEventListener("click", () => ask(b.dataset.q)));
ask("steps");
