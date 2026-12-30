import React, { useContext, useRef } from "react";
import { Plus, Trash2, Check, Layers, Wallet, ShieldCheck } from "lucide-react";
import { FormContext } from "../../store/FormContext";

type PaymentRow = {
  description: string;
  dueDate: string;
  amount: string;
};

const emptyRow = (): PaymentRow => ({
  description: "",
  dueDate: "",
  amount: "",
});

export default function ProjectStructure({
  currency = "USD",
}: {
  currency?: string;
}) {
  const formik = useContext(FormContext);
  const values = formik.values;
  const rows = values.formRows;

  const single =
    values.duration.unifiedPayment &&
    !values.duration.compensated;

  const milestoneDraft = useRef<PaymentRow[] | null>(null);
  const singleDraft = useRef<PaymentRow[] | null>(null);

  const selectPayment = (mode: "milestones" | "single") => {
    if (mode === "single" && single) return;

    if (
      mode === "milestones" &&
      values.duration.compensated &&
      !values.duration.unifiedPayment
    ) return;

    if (single) {
      singleDraft.current = rows.map(row => ({ ...row }));
    } else {
      milestoneDraft.current = rows.map(row => ({ ...row }));
    }

    const nextRows = mode === "single"
      ? singleDraft.current ?? [{
          description: "Complete project delivery",
          dueDate: rows.length === 1 ? rows[0].dueDate : "",
          amount: rows.length === 1 ? rows[0].amount : "",
        }]
      : milestoneDraft.current ?? [emptyRow()];

    void formik.setValues({
      ...values,
      duration: {
        compensated: mode === "milestones",
        unifiedPayment: mode === "single",
      },
      formRows: nextRows,
    });
  };

  const updateRow = (
    index: number,
    field: keyof PaymentRow,
    value: string
  ) => {
    void formik.setFieldValue(
      "formRows",
      rows.map((row, i) =>
        i === index ? {
          ...row,
          [field]: value,
          ...(single && !row.description.trim()
            ? { description: "Complete project delivery" }
            : {}),
        } : row
      )
    );
  };

  const total = rows.reduce((sum, row) => {
    const amount = Number(row.amount);
    return sum + (
      Number.isFinite(amount) && amount > 0
        ? Math.round(amount * 100)
        : 0
    );
  }, 0) / 100;

  const money = (amount: number) =>
    currency + " " + amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <section className="nova-proposal-card nova-payment-workspace">
      <h3 className="nova-proposal-section-title">
        Set your payment terms
      </h3>
      <p className="nova-payment-intro">
        Choose how you would like to be compensated for this project.
      </p>

      <div className="nova-payment-options" role="radiogroup"
        aria-label="Payment preference">
        {([
          {
            key: "milestones",
            title: "Payment by milestones",
            description: "Divide the project into stages with individual payments.",
            Icon: Layers,
            selected: values.duration.compensated && !values.duration.unifiedPayment,
          },
          {
            key: "single",
            title: "Single project payment",
            description: "Propose one payment for the completed project.",
            Icon: Wallet,
            selected: single,
          },
        ] as const).map(option => (
          <label key={option.key}
            className={"nova-payment-option" +
              (option.selected ? " is-selected" : "")}>
            <input
              type="radio"
              name="proposal-payment-mode"
              checked={option.selected}
              onChange={() => selectPayment(option.key)}
            />
            <span className="nova-payment-option-icon">
              <option.Icon size={21} />
            </span>
            <span className="nova-payment-option-copy">
              <strong>{option.title}</strong>
              <span>{option.description}</span>
            </span>
            <span className="nova-payment-radio">
              {option.selected && <Check size={13} />}
            </span>
          </label>
        ))}
      </div>

      {values.duration.compensated && values.duration.unifiedPayment && (
        <p className="nova-payment-intro" role="status">
          Your existing proposal includes both payment preferences.
          Select one option to change your payment arrangement.
        </p>
      )}

      {single ? (
        <div className="nova-payment-fields">
          <h4>Project compensation</h4>
          <p className="nova-payment-intro">
            Set the total amount and expected completion date.
          </p>
          <div className="nova-payment-single-grid">
            <label>
              Total project amount
              <span className="nova-payment-amount">
                <span>{currency}</span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={rows[0]?.amount ?? ""}
                  onChange={e => updateRow(0, "amount", e.target.value)}
                />
              </span>
            </label>
            <label>
              Expected completion date
              <input
                type="date"
                value={rows[0]?.dueDate ?? ""}
                onChange={e => updateRow(0, "dueDate", e.target.value)}
              />
            </label>
          </div>
        </div>
      ) : values.duration.compensated ? (
        <div className="nova-payment-fields">
          <h4>Project milestones</h4>
          <p className="nova-payment-intro">
            Define each deliverable, its deadline and proposed payment.
          </p>

          {rows.map((row, index) => (
            <div className="nova-payment-milestone" key={index}>
              <div className="nova-payment-milestone-heading">
                <strong>Milestone {index + 1}</strong>
                {rows.length > 1 && (
                  <button type="button"
                    aria-label={"Remove milestone " + (index + 1)}
                    onClick={() => void formik.setFieldValue(
                      "formRows",
                      rows.filter((_, i) => i !== index)
                    )}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <div className="nova-payment-milestone-grid">
                <label>
                  Deliverable
                  <input
                    value={row.description}
                    maxLength={500}
                    placeholder="Describe the deliverable"
                    onChange={e => updateRow(index, "description", e.target.value)}
                  />
                </label>
                <label>
                  Due date
                  <input type="date"
                    value={row.dueDate}
                    onChange={e => updateRow(index, "dueDate", e.target.value)}
                  />
                </label>
                <label>
                  Amount
                  <span className="nova-payment-amount">
                    <span>{currency}</span>
                    <input type="number" min="0.01" step="0.01"
                      placeholder="0.00"
                      value={row.amount}
                      onChange={e => updateRow(index, "amount", e.target.value)}
                    />
                  </span>
                </label>
              </div>
            </div>
          ))}

          <button type="button"
            className="nova-payment-add"
            disabled={rows.length >= 50}
            onClick={() => void formik.setFieldValue(
              "formRows", [...rows, emptyRow()]
            )}>
            <Plus size={17} /> Add milestone
          </button>
        </div>
      ) : (
        <div className="nova-payment-empty">
          Select a payment method to configure your compensation.
        </div>
      )}

      <div className="nova-payment-total">
        <div>
          <span>Proposed total</span>
          <p>{single ? "One project payment" : "Total proposed compensation"}</p>
        </div>
        <strong>{money(total)}</strong>
      </div>

      <div className="nova-payment-notice">
        <ShieldCheck size={18} />
        <span>
          These are proposed terms only. No contract is created
          and no payment is processed at this stage.
        </span>
      </div>
    </section>
  );
}
