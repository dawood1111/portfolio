// Answers the store's API calls with sample data, so the demo works without a server.
// Everything stays in this browser. An order made in the store appears in the admin page.
(() => {
    const KEY = "marketplace-demo";
    const products = [{"id": 1, "name": "اجاص مستورد", "price": 1.0, "fileName": "p1.webp", "category_Id": 1}, {"id": 2, "name": "الفراولة", "price": 0.65, "fileName": "p2.webp", "category_Id": 1}, {"id": 3, "name": "باذنجان حبة صغيرة 500 غم", "price": 1.45, "fileName": "p3.webp", "category_Id": 1}, {"id": 4, "name": "بصل أبيض 1 كغ", "price": 0.8, "fileName": "p4.webp", "category_Id": 1}, {"id": 5, "name": "بطيخ قطعة واحدة - الوزن (6 كجم - 7.5 كجم)", "price": 0.55, "fileName": "p5.webp", "category_Id": 1}, {"id": 6, "name": "تفاح أصفر 500 غم", "price": 1.45, "fileName": "p6.webp", "category_Id": 1}, {"id": 7, "name": "أجنحة دجاج", "price": 6.6, "fileName": "p7.webp", "category_Id": 2}, {"id": 8, "name": "الوزن 900 غم – 1600 غمدجاج الجزيرة كامل", "price": 6.0, "fileName": "p8.webp", "category_Id": 2}, {"id": 9, "name": "تندر دجاج صحن طازج", "price": 5.85, "fileName": "p9.webp", "category_Id": 2}, {"id": 10, "name": "دجاج الجزيرة مجمد كامل مسحب", "price": 3.1, "fileName": "p10.webp", "category_Id": 2}, {"id": 11, "name": "دجاج كامل طازج", "price": 4.7, "fileName": "p11.webp", "category_Id": 2}, {"id": 12, "name": "شيش طازج", "price": 3.4, "fileName": "p12.webp", "category_Id": 2}, {"id": 13, "name": "ريف خبز بذور الكتان 250 جرام", "price": 0.75, "fileName": "p13.webp", "category_Id": 3}, {"id": 14, "name": "ريف خبز بني 510 جرام", "price": 0.65, "fileName": "p14.webp", "category_Id": 3}, {"id": 15, "name": "ريفي خبز دايت عالي الألياف 6 قطع", "price": 0.8, "fileName": "p15.webp", "category_Id": 3}, {"id": 16, "name": "فورنجي خبز طازج 1 كيلو", "price": 1.9, "fileName": "p16.webp", "category_Id": 3}, {"id": 17, "name": "بلدنا حليب بنكهة الموز 250 مل", "price": 2.55, "fileName": "p17.webp", "category_Id": 4}, {"id": 18, "name": "بلدنا حليب قليل الدسم طويل الأجل 1 لتر", "price": 2.5, "fileName": "p18.webp", "category_Id": 4}, {"id": 19, "name": "جميد سائل 1000مل", "price": 2.45, "fileName": "p19.webp", "category_Id": 4}, {"id": 20, "name": "حليب 1 لتر", "price": 0.8, "fileName": "p20.webp", "category_Id": 4}, {"id": 21, "name": "حليب المراعي كامل الدسم", "price": 1.15, "fileName": "p21.webp", "category_Id": 4}, {"id": 22, "name": "حليب بلدنا شوكولاتة 250 مل", "price": 2.0, "fileName": "p22.webp", "category_Id": 4}, {"id": 23, "name": "سنيورة روست بيف ايطالي فاخر 200 جم", "price": 3.15, "fileName": "p23.webp", "category_Id": 5}, {"id": 24, "name": "سنيورة روست حبش اقتصادي 500 غم", "price": 3.55, "fileName": "p24.webp", "category_Id": 5}, {"id": 25, "name": "سنيورة صدر دجاج شرائح 200 غم", "price": 3.6, "fileName": "p25.webp", "category_Id": 5}, {"id": 26, "name": "سنيورة لانشون ديك رومي 800 جم", "price": 1.1, "fileName": "p26.webp", "category_Id": 5}, {"id": 27, "name": "سنيورة لانشون لحم 340 جم", "price": 2.75, "fileName": "p27.webp", "category_Id": 5}, {"id": 28, "name": "سنيورة مرتديلا بقري بالفلفل 200 غم", "price": 2.95, "fileName": "p28.webp", "category_Id": 5}, {"id": 29, "name": "الكسيح كاكاو بودرة 150 غم (1)", "price": 1.15, "fileName": "p29.webp", "category_Id": 6}, {"id": 30, "name": "ايس كريم ايسبرج - مكيكون فانيليا 130 جم", "price": 0.55, "fileName": "p30.webp", "category_Id": 6}, {"id": 31, "name": "ايس كريم ايسبرج شوكولاتة مكيكون 130 جم", "price": 1.1, "fileName": "p31.webp", "category_Id": 6}, {"id": 32, "name": "توداي شوكولاتة الحليب مع التوت البري بدون سكر مضاف 65 جرام", "price": 0.4, "fileName": "p32.webp", "category_Id": 6}, {"id": 33, "name": "توداي شوكولاتة بالحليب بالفستق بدون سكر مضاف 65 جرام", "price": 1.9, "fileName": "p33.webp", "category_Id": 6}, {"id": 34, "name": "توداي شوكولاتة للحلويات 250 جم", "price": 1.75, "fileName": "p34.webp", "category_Id": 6}, {"id": 35, "name": "أكواب ورقية إسبريسو 120 مل 50 قطعة", "price": 2.4, "fileName": "p35.webp", "category_Id": 7}, {"id": 36, "name": "باجي أكياس قمامة 18 كيس صغير 62x52 سم", "price": 1.55, "fileName": "p36.webp", "category_Id": 7}, {"id": 37, "name": "باجي مفارش سفرة 44 قطعة 90 × 90 سم", "price": 3.7, "fileName": "p37.webp", "category_Id": 7}, {"id": 38, "name": "حبل قماش أمامي من فيرست لتجفيف الملابس، حبل قطن نايلون، 10 متر، عبوة من 4 قطع (متعددة الألوان)", "price": 2.5, "fileName": "p38.webp", "category_Id": 7}, {"id": 39, "name": "حطاب ملعقة بلاستيك 25 قطعة", "price": 3.6, "fileName": "p39.webp", "category_Id": 7}, {"id": 40, "name": "سمايل كار 100 منديل  6", "price": 3.45, "fileName": "p40.webp", "category_Id": 7}, {"id": 41, "name": "سنيورة اصابع دجاج 900 غم", "price": 3.05, "fileName": "p41.webp", "category_Id": 8}, {"id": 42, "name": "سنيورة بطاطس مقلية مجمدة 2.5 ك", "price": 2.65, "fileName": "p42.webp", "category_Id": 8}, {"id": 43, "name": "سنيورة بيف برجر جامبو 1 كغم", "price": 3.4, "fileName": "p43.webp", "category_Id": 8}, {"id": 44, "name": "سنيورة تندر دجاج 400 غم", "price": 2.7, "fileName": "p44.webp", "category_Id": 8}, {"id": 45, "name": "سنيورة حلقات دجاج 900 غم", "price": 1.65, "fileName": "p45.webp", "category_Id": 8}, {"id": 46, "name": "سنيورة سجق حلبي 200غم", "price": 2.2, "fileName": "p46.webp", "category_Id": 8}, {"id": 47, "name": "السمّان قهوة خليجية - قهوة محمصة مطحونة بالهيل والزعفران 450غ", "price": 5.9, "fileName": "p47.webp", "category_Id": 9}, {"id": 48, "name": "العطار بابونج 20 كيس", "price": 1.25, "fileName": "p48.webp", "category_Id": 9}, {"id": 49, "name": "العطار زعتر بري 20 كيس", "price": 1.3, "fileName": "p49.webp", "category_Id": 9}, {"id": 50, "name": "العطار زنجبيل و ليمون 20 كيس", "price": 4.75, "fileName": "p50.webp", "category_Id": 9}, {"id": 51, "name": "العطار زنجبيل وليمون 20 كيس", "price": 2.7, "fileName": "p51.webp", "category_Id": 9}, {"id": 52, "name": "العميد قهوة سريعة التحضير 2 في 1 كلاسيك 14.5 جرام  12 قطعة", "price": 4.2, "fileName": "p52.webp", "category_Id": 9}, {"id": 53, "name": "أبو راشد مياه 12600 مل", "price": 1.05, "fileName": "p53.webp", "category_Id": 10}, {"id": 54, "name": "الزهراء قارورة ماء للكولر 10 لتر", "price": 0.85, "fileName": "p54.webp", "category_Id": 10}, {"id": 55, "name": "ايس بديل الماء عنب توت بري 502 مل", "price": 2.0, "fileName": "p55.webp", "category_Id": 10}, {"id": 56, "name": "ثلج 1 كيلو", "price": 0.6, "fileName": "p56.webp", "category_Id": 10}, {"id": 57, "name": "زاكى عصير فواكه مشكلة 200 مل", "price": 0.95, "fileName": "p57.webp", "category_Id": 10}, {"id": 58, "name": "سما مشروب غازي ليمون زيرو 250 مل", "price": 0.6, "fileName": "p58.webp", "category_Id": 10}, {"id": 59, "name": "Loyal Fabric Softener & Freshener Soft Pink 3 Liters", "price": 4.15, "fileName": "p59.webp", "category_Id": 11}, {"id": 60, "name": "Touri Liquid Soap For Hand & Body Jewels 500ml", "price": 2.3, "fileName": "p60.webp", "category_Id": 11}, {"id": 61, "name": "Touri Liquid Soap For Hand & Body More Roses 500ml", "price": 2.7, "fileName": "p61.webp", "category_Id": 11}, {"id": 62, "name": "Touri Liquid Soap For Hand & Body Peach & Peach 400ml", "price": 4.7, "fileName": "p62.webp", "category_Id": 11}, {"id": 63, "name": "Touri Liquid Soap For Hand & Body Purple Love 400ml", "price": 2.55, "fileName": "p63.webp", "category_Id": 11}, {"id": 64, "name": "توري باور جل التنظيف البارد الأوتوماتيكي 3 لتر", "price": 3.75, "fileName": "p64.webp", "category_Id": 11}, {"id": 65, "name": "الكسيح طحينة الذهبية 900 غم", "price": 4.6, "fileName": "p65.webp", "category_Id": 12}, {"id": 66, "name": "الكسيح فطر شرائح 380 جم", "price": 1.2, "fileName": "p66.webp", "category_Id": 12}, {"id": 67, "name": "الكسيح فول حبة كبيرة 390 غم", "price": 1.05, "fileName": "p67.webp", "category_Id": 12}, {"id": 68, "name": "الكسيح فول مدمس حبة صغيرة 390غم", "price": 1.75, "fileName": "p68.webp", "category_Id": 12}, {"id": 69, "name": "الكسيح متبل بالطحينة 135 غم", "price": 4.0, "fileName": "p69.webp", "category_Id": 12}, {"id": 70, "name": "الكسيح معجون البندورة 135  غم", "price": 3.4, "fileName": "p70.webp", "category_Id": 12}];
    const day = (n) => new Date(Date.now() - n * 864e5).toISOString();
    const root = document.currentScript.src.replace(/demo\.js.*$/, "");

    function sample() {
        const names = ["Sample One", "Sample Two", "Sample Three", "Sample Four", "Sample Five", "Sample Six", "Sample Seven", "Sample Eight"];
        const statuses = ["Pending", "Shipped", "Deliverd", "Deliverd", "Canceled", "Deliverd", "Pending", "Shipped"];
        const orders = [];
        const items = [];
        names.forEach((name, i) => {
            const lines = [0, 1, 2].slice(0, 1 + (i % 3)).map((k) => {
                const product = products[(i * 7 + k * 5) % 24];
                const quantity = 1 + ((i + k * 2) % 4);
                return { id: items.length + k + 1, orderId: i + 1, productName: product.name, quantity, price: product.price, totalPrice: product.price * quantity };
            });
            items.push(...lines);
            const [firstName, lastName] = name.split(" ");
            orders.push({
                id: i + 1, orderDate: day(8 - i), orderStatus: statuses[i], totalPrice: lines.reduce((sum, l) => sum + l.totalPrice, 0),
                shippingAddress: { firstName, lastName, country: "Jordan", city: ["Amman", "Irbid", "Zarqa"][i % 3], streetAddress: `${i + 1} Sample Street`, phoneNumber: "0555 0100" },
            });
        });
        return { products, orders, items, cart: [], address: null };
    }

    const load = () => JSON.parse(localStorage.getItem(KEY)) || sample();
    const save = (data) => localStorage.setItem(KEY, JSON.stringify(data));
    const json = (data, status = 200) => new Response(typeof data === "string" ? data : JSON.stringify(data), { status });
    const token = (role) => `demo.${btoa(JSON.stringify({ role }))}.demo`;

    const readFile = (file) =>
        new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(file);
        });

    async function answer(url, options) {
        const data = load();
        const q = url.searchParams;
        const body = typeof options.body === "string" ? JSON.parse(options.body) : options.body;
        const sold = data.orders.filter((order) => order.orderStatus !== "Canceled");

        switch (url.pathname) {
            case "/UserAdmin/GetProducts": return json(data.products);
            case "/User/Login": return json(token(/admin/i.test(body.Email) ? "Admin" : "User"));
            case "/User/Resgister": return json(token("User"));
            case "/CartItem/AddCartItem": data.cart = body; break;
            case "/api/shippingAddress/Add":
                data.address = { firstName: body.firstName, lastName: body.lastName, country: body.Country, city: body.City, streetAddress: body.StreetAddress, phoneNumber: body.PhoneNumber };
                break;
            case "/OrderItem/CreateOrderItem": {
                const id = Math.max(0, ...data.orders.map((order) => order.id)) + 1;
                const lines = data.cart.map(({ productName, quantity }, k) => {
                    const price = data.products.find((product) => product.name === productName)?.price ?? 0;
                    return { id: Date.now() + k, orderId: id, productName, quantity, price, totalPrice: price * quantity };
                });
                data.items.push(...lines);
                data.orders.push({ id, orderDate: day(0), orderStatus: "Pending", totalPrice: lines.reduce((sum, l) => sum + l.totalPrice, 0), shippingAddress: data.address });
                data.cart = [];
                break;
            }
            case "/UserAdmin/GetAllOrders": return json(data.orders);
            case "/UserAdmin/GetOrderItems": return json(data.items);
            case "/UserAdmin/GetStatus":
                return json([...new Set(data.orders.map((o) => o.orderStatus))].map((status) => ({ status, count: data.orders.filter((o) => o.orderStatus === status).length })));
            case "/UserAdmin/UserPerMonth": return json([3, 5, 4, 8, 6, 9, 7, 10, 8, 11, 9, 13].map((count, i) => ({ day: i + 1, count })));
            case "/DashBoard/TotalRevenue": return json({ totalRevenue: sold.reduce((sum, o) => sum + o.totalPrice, 0) });
            case "/DashBoard/TotalOrders": return json({ totalOrders: data.orders.length });
            case "/DashBoard/TotalBuyers":
                return json({ totalBuyers: new Set(data.orders.map((o) => o.shippingAddress.firstName + o.shippingAddress.lastName)).size });
            case "/UserAdmin/UpdateOrderStatus": data.orders.find((o) => o.id === Number(q.get("OrderId"))).orderStatus = body.orderStatus; break;
            case "/UserAdmin/DeleteOrder": {
                const id = Number(q.get("OrderId"));
                data.orders = data.orders.filter((o) => o.id !== id);
                data.items = data.items.filter((item) => item.orderId !== id);
                break;
            }
            case "/UserAdmin/ProductDelete": data.products = data.products.filter((p) => p.name !== q.get("Name")); break;
            case "/UserAdmin/UpdateProduct": {
                const product = data.products.find((p) => p.name === q.get("Name"));
                product.name = q.get("NewName") || product.name;
                product.price = Number(q.get("NewPrice") ?? product.price);
                break;
            }
            case "/UserAdmin/AddProduct": {
                const options = [...document.querySelectorAll(".category option")].map((o) => o.value);
                data.products.push({
                    id: Date.now(), name: body.get("name"), price: Number(body.get("price")), fileName: "new", picture: await readFile(body.get("Image")),
                    category_Id: options.indexOf(q.get("CategoryName")) + 1,
                });
                break;
            }
            default: return json({}, 404);
        }
        try {
            save(data);
        } catch {
            return json({}, 507); // the browser's storage is full
        }
        return json({});
    }

    const realFetch = window.fetch.bind(window);
    window.fetch = async (input, options = {}) => {
        const url = new URL(input, location.href);
        if (url.port !== "5296") return realFetch(input, options);
        await new Promise((resolve) => setTimeout(resolve, 150));
        return answer(url, options);
    };

    // The visitor is already logged in, so nobody has to make an account.
    const admin = location.pathname.includes("/AdminPage/");
    if (!location.pathname.includes("/AuthenticationInterface/")) localStorage.setItem("token", token(admin ? "Admin" : "User"));

    // Products added in the demo have their picture inside the data.
    document.addEventListener("error", ({ target }) => {
        if (target.tagName !== "IMG" || !target.src.endsWith("/Image/new")) return;
        const text = target.closest(".proud, .product, li")?.textContent ?? "";
        const product = load().products.find((p) => p.picture && text.includes(p.name));
        if (product) target.src = product.picture;
    }, true);

    document.addEventListener("DOMContentLoaded", () => {
        const bar = document.createElement("div");
        bar.setAttribute("role", "region");
        bar.setAttribute("aria-label", "Demo");
        bar.innerHTML = `<style>
            .demo-bar { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 20px; padding: 6px 16px; background: #17301F; color: #fff; font: 500 15px/1.4 "Readex Pro", sans-serif; }
            .demo-bar a, .demo-bar button { display: inline-flex; align-items: center; min-height: 40px; padding: 0; border: 0; background: none; color: #FFE45C; font: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
            @media (max-width: 560px) { .demo-more { display: none; } .demo-bar { gap: 0 16px; padding: 4px 12px; } }
        </style><span>Demo with sample data.<span class="demo-more"> Nothing leaves your browser.</span></span>
        <a href="${root}MainPage/MainPage.html">Store</a><a href="${root}AdminPage/AdmimPage.html">Admin</a>
        <button type="button">Start over</button><a href="${root}../../">Portfolio</a>`;
        bar.className = "demo-bar";
        bar.querySelector("button").addEventListener("click", () => {
            [KEY, "cart", "favourites"].forEach((key) => localStorage.removeItem(key));
            location.reload();
        });
        document.body.prepend(bar);
    });
})();
