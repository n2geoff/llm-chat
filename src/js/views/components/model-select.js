import { h } from "../../../vendor/mite.js";

export function ModelSelect({ state, update }) {
    return h("label", { class: "model-select" }, [
        "Model",
        h("select", {name: "model", disabled: state.models.length === 0, onchange: (e) => update({ model: e.target.value })}, [
            state.models.map((name) =>
                h("option", { key: name, value: name, selected: name === state.model }, name),
            ),
            state.models.length === 0 &&
                h("option", {}, state.modelsError
                    ? "Failed to fetch models"
                    : "No models available",
            ),
        ]),
    ]);
}
