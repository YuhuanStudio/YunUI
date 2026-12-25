import { createElement as h, Component, useState, useEffect, useReducer } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import * as core from "../../../dist/index.js";
import * as patterns from "../../../dist/patterns.js";
import * as ai from "../../../dist/ai.js";
import * as chat from "../../../dist/chat.js";
import * as content from "../../../dist/content.js";
import * as charts from "../../../dist/charts.js";
import * as pickers from "../../../dist/pickers.js";
import * as model from "../../../dist/model.js";
import * as modelCard from "../../../dist/model-card.js";
import { screens } from "./screens.jsx";
import { catalog } from "./catalog.jsx";

const params = new URLSearchParams(location.search);
const root = createRoot(document.getElementById("root"));
const painted = () => new Promise((done) => window.__raf0(() => window.__to0(done, 0)));
window.__painted = painted;

const name = params.get("s");
if (name) {
  const Screen = screens[name];
  const t = performance.now();
  flushSync(() => root.render(h(Screen)));
  document.body.offsetHeight;
  window.__mount = performance.now() - t;
  painted().then(() => { window.__ready = true; });
} else {
  window.__catalog = catalog({ ...core, ...patterns, ...ai, ...chat, ...content, ...charts, ...pickers, ...model, ...modelCard }, root);
  window.__ready = true;
}
