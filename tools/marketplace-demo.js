// Answers the store's API calls with sample data, so the demo works without a server.
// Everything stays in this browser. An order made in the store appears in the admin page.
(() => {
    const KEY = "marketplace-demo";
    const products = __PRODUCTS__;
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
