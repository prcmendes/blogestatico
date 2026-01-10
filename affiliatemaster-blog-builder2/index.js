
import React from "react";
import { createRoot } from "react-dom/client";

const App = () => {
  return (
    React.createElement("div", { className: "p-6 text-center" },
      React.createElement("h1", { className: "text-3xl font-bold" }, "AffiliateMaster Blog"),
      React.createElement("p", null, "Site funcionando no Netlify 🎉")
    )
  );
};

const root = createRoot(document.getElementById("root"));
root.render(React.createElement(App));
