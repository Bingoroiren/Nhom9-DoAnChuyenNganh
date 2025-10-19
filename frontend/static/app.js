import React from "react";
import { createRoot } from "react-dom/client";

const h = React.createElement;

function Section(props){
  return h("div", {className: "bg-white/70 glass rounded-2xl shadow p-6"},
    h("h2", {className: "text-xl font-semibold mb-4"}, props.title),
    props.children
  );
}

function App(){
  const [chat, setChat] = React.useState("");
  const [reply, setReply] = React.useState("");
  const [trainMetrics, setTrainMetrics] = React.useState(null);
  const [pred, setPred] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  async function callChat(){
    setLoading(true);
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({message: chat})
    });
    const j = await r.json();
    setReply(j.reply || "Không có phản hồi");
    setLoading(false);
  }

  async function uploadCSV(e){
    e.preventDefault();
    const f = e.target.file.files[0];
    if(!f){ alert("Chọn file CSV trước nhé!"); return; }
    const fd = new FormData();
    fd.append("file", f);
    fd.append("user_id", "default");
    setLoading(true);
    const r = await fetch("/api/train", { method: "POST", body: fd });
    const j = await r.json();
    if(!r.ok){ alert(j.detail || "Lỗi huấn luyện"); }
    setTrainMetrics(j.metrics || null);
    setLoading(false);
  }

  async function doPredict(e){
    e.preventDefault();
    const payload = {
      user_id: "default",
      date: e.target.date.value,
      product: e.target.product.value,
      price: parseFloat(e.target.price.value || 0),
      promo: parseInt(e.target.promo.value || 0),
      weather: e.target.weather.value,
      holiday: parseInt(e.target.holiday.value || 0)
    };
    setLoading(true);
    const r = await fetch("/api/predict", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload)
    });
    const j = await r.json();
    if(!r.ok){ alert(j.detail || "Lỗi dự đoán"); setLoading(false); return; }
    setPred(j.prediction);
    setLoading(false);
  }

  return h("div", {className: "max-w-6xl mx-auto py-10 px-4"},
    h("header", {className: "mb-10"},
      h("h1", {className: "text-3xl font-bold"}, "Drink Forecast Chatbot"),
      h("p", {className: "text-slate-600"}, "Tư vấn & dự đoán tiêu thụ cho cửa hàng đồ uống.")
    ),
    h("div", {className: "grid md:grid-cols-3 gap-6"},
      h(Section, {title: "1) Trò chuyện tư vấn"},
        h("div", {className: "space-y-3"},
          h("textarea", {
            className: "w-full rounded-xl border p-3",
            rows: 4,
            placeholder: "Hỏi về khuyến mãi, menu, tối ưu doanh số...",
            value: chat,
            onChange: (e)=>setChat(e.target.value)
          }),
          h("button", {onClick: callChat, className: "px-4 py-2 rounded-xl bg-slate-900 text-white hover:opacity-90"}, "Gửi"),
          loading ? h("div", {className: "text-sm text-slate-500"}, "Đang xử lý...") : null,
          reply ? h("div", {className: "p-3 rounded-xl bg-slate-100 text-sm"}, reply) : null,
          h("p", {className: "text-xs text-slate-500"}, "Nguồn thông tin: OpenAI.")
        )
      ),
      h(Section, {title: "2) Huấn luyện từ CSV"},
        h("form", {className: "space-y-3", onSubmit: uploadCSV},
          h("input", {type: "file", name: "file", accept: ".csv", className: "w-full"}),
          h("button", {className: "px-4 py-2 rounded-xl bg-emerald-600 text-white hover:opacity-90"}, "Tải lên & Huấn luyện")
        ),
        trainMetrics ? h("div", {className: "mt-3 text-sm"},
          h("div", null, ["MAE: ", h("b", null, trainMetrics.MAE?.toFixed ? trainMetrics.MAE.toFixed(2) : trainMetrics.MAE)]),
          h("div", null, ["RMSE: ", h("b", null, trainMetrics.RMSE?.toFixed ? trainMetrics.RMSE.toFixed(2) : trainMetrics.RMSE)])
        ) : null,
        h("p", {className: "text-xs text-slate-500 mt-2"},
          "CSV tối thiểu: cột ", h("b", null, "date, product, qty"), ". Tùy chọn: price, promo, weather, holiday."
        )
      ),
      h(Section, {title: "3) Dự đoán nhanh"},
        h("form", {className: "space-y-3", onSubmit: doPredict},
          h("input", {className: "w-full border rounded-xl p-2", name: "date", type: "date", required: true}),
          h("input", {className: "w-full border rounded-xl p-2", name: "product", placeholder: "Tên đồ uống", required: true}),
          h("div", {className: "grid grid-cols-2 gap-2"},
            h("input", {className: "border rounded-xl p-2", name: "price", type: "number", step: "0.01", placeholder: "Giá"}),
            h("input", {className: "border rounded-xl p-2", name: "promo", type: "number", step: "1", placeholder: "Promo (0/1)"})
          ),
          h("div", {className: "grid grid-cols-2 gap-2"},
            h("input", {className: "border rounded-xl p-2", name: "weather", placeholder: "Thời tiết (nắng/mưa...)" }),
            h("input", {className: "border rounded-xl p-2", name: "holiday", type: "number", step: "1", placeholder: "Lễ (0/1)"})
          ),
          h("button", {className: "px-4 py-2 rounded-xl bg-indigo-600 text-white hover:opacity-90"}, "Dự đoán")
        ),
        (pred !== null) ? h("div", {className: "mt-3 text-sm"}, ["Dự đoán số lượng: ", h("b", null, (pred).toFixed ? pred.toFixed(1) : pred), " ly"]) : null
      )
    ),
    h("footer", {className: "mt-12 text-center text-xs text-slate-500"}, "© 2025 — Demo học phần Đồ án chuyên ngành.")
  );
}

createRoot(document.getElementById("root")).render(h(App));
