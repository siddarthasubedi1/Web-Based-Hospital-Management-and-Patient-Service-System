import { useState } from "react";
import { api } from "../../services/api";
import { List, act, useApi } from "./shared";

const auth = { auth: true };

function Field({ field, value, options }) {
  const { name, label, type = "text", required } = field;
  const common = { name, required, className: "input-ui mt-1", defaultValue: value ?? "" };
  if (type === "checkbox") {
    return <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={name} defaultChecked={value ?? field.initial ?? false} />{label}</label>;
  }
  return (
    <label className={`text-sm ${type === "area" ? "md:col-span-2" : ""}`}>
      {label}
      {type === "area" ? <textarea {...common} />
        : type === "select" ? (
          <select {...common}>
            <option value="">{required ? "Choose" : "None"}</option>
            {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
          </select>
        ) : <input {...common} {...(type === "file" ? { defaultValue: undefined, accept: ".pdf,.jpg,.jpeg,.png" } : { type, step: type === "number" ? "any" : undefined })} />}
    </label>
  );
}

// Options can be a fixed list or loaded from the API ({ path, text }).
function useOptions(fields) {
  const remote = fields.find((f) => f.source);
  const { data, error } = useApi(remote?.source.path ?? "/doctors/specializations/");
  const ready = !remote || data;
  const optionsFor = (f) => (f.source ? (data ?? []).map((item) => [item.id, f.source.text(item)]) : f.options);
  return { ready, error, optionsFor };
}

function Editor({ config, item, onSaved, onCancel }) {
  const fields = config.fields.filter((f) => !(item && f.createOnly));
  const { ready, error, optionsFor } = useOptions(fields);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    let body = new FormData(form);
    if (!fields.some((f) => f.type === "file")) {
      body = Object.fromEntries(body);
      fields.forEach((f) => {
        if (f.type === "checkbox") body[f.name] = form.elements[f.name].checked;
        else if (f.nullable && body[f.name] === "") body[f.name] = null;
      });
    }
    setBusy(true);
    setMessage("");
    try {
      if (item) await api.patch(`${config.path}${item.id}/`, body, auth);
      else await api.post(config.createPath ?? config.path, body, auth);
      form.reset();
      setMessage("Saved.");
      onSaved();
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  };

  if (!ready) return <p className="card-ui p-6">{error || "Loading…"}</p>;
  return (
    <form onSubmit={submit} className="card-ui grid gap-3 p-6 md:grid-cols-2">
      <h2 className="font-display text-2xl md:col-span-2">{item ? "Edit" : "Add"} {config.one}</h2>
      {fields.map((f) => <Field key={f.name} field={f} value={item?.[f.name]} options={optionsFor(f)} />)}
      <button disabled={busy} className="btn-primary md:col-span-2 disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
      {item && <button type="button" className="underline md:col-span-2" onClick={onCancel}>Stop editing</button>}
      {message && <p role="status" className="md:col-span-2">{message}</p>}
    </form>
  );
}

export default function Manage({ config }) {
  const [editing, setEditing] = useState(null);
  const [version, setVersion] = useState(0);
  const changed = () => { setEditing(null); setVersion((v) => v + 1); };

  return (
    <>
      {config.fields && (config.canCreate !== false || editing) && (
        <Editor key={editing?.id ?? "new"} config={config} item={editing} onCancel={() => setEditing(null)}
          onSaved={() => { if (editing) setEditing(null); setVersion((v) => v + 1); }} />
      )}
      <List key={version} title={config.title} path={config.path} search filters={config.filters}>
        {(item, reload) => (
          <>
            <span className="min-w-0 break-words">{config.line(item)}</span>
            <span className="flex flex-wrap gap-3">
              {config.extra?.(item, reload)}
              {config.canEdit && <button className="underline" onClick={() => setEditing(item)}>Edit</button>}
              {config.canDelete && <button className="underline" onClick={() => window.confirm("Delete this? It cannot be undone.") && act(api.delete(`${config.path}${item.id}/`, auth), changed)}>Delete</button>}
            </span>
          </>
        )}
      </List>
    </>
  );
}
