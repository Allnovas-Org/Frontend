import React, {
  forwardRef, useEffect, useId, useLayoutEffect,
  useRef, useState,
} from "react";
import { createPortal } from "react-dom";
import "./premium-dropdowns.css";

type Props = React.SelectHTMLAttributes<HTMLSelectElement>;

export const PremiumSelect = forwardRef<HTMLSelectElement, Props>(
  function PremiumSelect(props, forwardedRef) {
    const {
      children, className, style, multiple,
      size, ...nativeProps
    } = props;

    const native = useRef<HTMLSelectElement | null>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const searchInput = useRef<HTMLInputElement>(null);
    const listId = useId();

    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [revision, refresh] = useState(0);
    const [active, setActive] = useState(0);
    const [dark, setDark] = useState(false);
    const [position, setPosition] = useState<React.CSSProperties>({});

    const options = Array.from(native.current?.options || []).map(
      (option, index) => ({
        index,
        value: option.value,
        label: option.label || option.text,
        selected: option.selected,
        disabled: option.disabled ||
          Boolean(option.closest("optgroup")?.disabled),
        hidden: option.hidden,
        group: option.closest("optgroup")?.label || "",
      })
    ).filter(option => !option.hidden);

    const selected = options.find(option => option.selected);
    const activeOptionId = `${listId}-option-${active}`;
    const filtered = options.filter(option =>
      `${option.label} ${option.group}`
        .toLowerCase().includes(search.toLowerCase())
    );

    const searchable = options.length > 8;

    const assignRef = React.useCallback(
      (element: HTMLSelectElement | null) => {
        native.current = element;

        if (typeof forwardedRef === "function") {
          forwardedRef(element);
        } else if (forwardedRef) {
          forwardedRef.current = element;
        }
      }, [forwardedRef]
    );

    useLayoutEffect(() => {
      refresh(value => value + 1);
    }, [children, props.value, props.defaultValue, props.disabled]);

    useEffect(() => {
      const element = native.current;
      if (!element) return;

      const update = () => refresh(value => value + 1);

      const observer = new MutationObserver(update);
      observer.observe(element, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });

      element.addEventListener("change", update);
      const reset = () => requestAnimationFrame(update);
      element.form?.addEventListener("reset", reset);

      return () => {
        observer.disconnect();
        element.removeEventListener("change", update);
        element.form?.removeEventListener("reset", reset);
      };
    }, []);

    function close(restoreFocus = false) {
      setOpen(false);
      setSearch("");
      if (restoreFocus) trigger.current?.focus();
    }

    function choose(index: number) {
      const element = native.current;
      const option = element?.options[index];

      if (!element || !option || option.disabled ||
          option.closest("optgroup")?.disabled ||
          element.disabled) return;

      if (element.selectedIndex !== index) {
        element.selectedIndex = index;
        element.dispatchEvent(
          new Event("change", { bubbles: true })
        );
      }

      refresh(value => value + 1);
      close(true);
    }

    function updatePosition() {
      const element = trigger.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      const below = viewport - rect.bottom - 12;
      const above = rect.top - 12;
      const upward = below < 250 && above > below;
      const available = upward ? above : below;
      const width = Math.min(
        Math.max(rect.width, 220),
        window.innerWidth - 24
      );

      const theme = element.closest(
        '[data-client-theme="dark"],' +
        '[data-freelancer-theme="dark"],' +
        '[data-theme="dark"],.dark'
      );

      setDark(Boolean(theme));

      setPosition({
        position: "fixed",
        width,
        left: Math.max(12, Math.min(
          rect.left, window.innerWidth - width - 12
        )),
        maxHeight: Math.max(80, Math.min(360, available - 8)),
        ...(upward
          ? { bottom: viewport - rect.top + 7 }
          : { top: rect.bottom + 7 }),
      });
    }

    useLayoutEffect(() => {
      if (!open) return;

      updatePosition();

      if (searchable) searchInput.current?.focus();
      else panel.current?.focus();

      const outside = (event: PointerEvent) => {
        const target = event.target as Node;

        if (!trigger.current?.contains(target) &&
            !panel.current?.contains(target)) {
          close();
        }
      };

      document.addEventListener("pointerdown", outside);
      window.addEventListener("resize", updatePosition);
      window.addEventListener("scroll", updatePosition, true);

      return () => {
        document.removeEventListener("pointerdown", outside);
        window.removeEventListener("resize", updatePosition);
        window.removeEventListener("scroll", updatePosition, true);
      };
    }, [open, searchable]);

    useEffect(() => {
      if (props.disabled && open) close();
    }, [props.disabled, open]);

    useEffect(() => {
      if (!open) return;

      panel.current?.querySelector(
        '[data-active="true"]'
      )?.scrollIntoView({ block: "nearest" });
    }, [active, open]);

    function show() {
      if (props.disabled) return;

      setSearch("");
      setActive(Math.max(0, options.findIndex(
        option => option.selected && !option.disabled
      )));
      setOpen(true);
    }

    function keyboard(event: React.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(true);
        return;
      }

      if (event.key === "Tab") {
        close(true);
        return;
      }

      if (event.target === searchInput.current &&
          ["Home", "End"].includes(event.key)) return;

      if (event.key === "Enter" && open) {
        event.preventDefault();

        const option = filtered[active];
        if (option && !option.disabled) choose(option.index);
        return;
      }

      if (!["ArrowDown", "ArrowUp", "Home", "End"]
          .includes(event.key)) return;

      event.preventDefault();

      if (!open) {
        show();
        return;
      }

      const enabled = filtered
        .map((option, index) => option.disabled ? -1 : index)
        .filter(index => index >= 0);

      if (!enabled.length) return;

      const current = enabled.indexOf(active);

      if (event.key === "Home") setActive(enabled[0]);
      else if (event.key === "End")
        setActive(enabled[enabled.length - 1]);
      else if (event.key === "ArrowDown")
        setActive(enabled[(current + 1) % enabled.length]);
      else
        setActive(enabled[
          (current < 0 ? 0 : current - 1 + enabled.length)
          % enabled.length
        ]);
    }

    // Preserve native behaviour for specialised listboxes.
    if (multiple || (size && size > 1)) {
      return <select {...nativeProps}
        multiple={multiple} size={size}
        className={className} style={style}
        ref={assignRef}>{children}</select>;
    }

    return (
      <div className={`nova-select-root ${className || ""}`}
        style={style} data-revision={revision}>

        <select {...nativeProps}
          ref={assignRef}
          className="nova-select-native"
          tabIndex={-1}
          aria-hidden="true"
          onInvalid={event => {
            props.onInvalid?.(event);
            trigger.current?.focus();
          }}
          onFocus={event => {
            props.onFocus?.(event);
            trigger.current?.focus();
          }}>
          {children}
        </select>

        <button
          ref={trigger}
          type="button"
          className="nova-select-trigger"
          disabled={props.disabled}
          aria-label={
            props["aria-label"] ||
            native.current?.labels?.[0]?.textContent?.trim() ||
            props.name ||
            selected?.label ||
            "Select an option"
          }
          aria-labelledby={props["aria-labelledby"]}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-required={props.required}
          aria-invalid={props["aria-invalid"]}
          onClick={() => open ? close() : show()}
          onKeyDown={keyboard}
          onBlur={event => {
            if (panel.current?.contains(event.relatedTarget)) return;
            if (!open) {
              native.current?.dispatchEvent(
                new FocusEvent("focusout", { bubbles: true })
              );
            }
          }}>
          <span>{selected?.label || "Select an option"}</span>
          <svg width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.8"
            className={open ? "nova-chevron-open" : ""}>
            <path d="m6 9 6 6 6-6"
              strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        {open && createPortal(
          <div ref={panel}
            className={`nova-select-panel ${dark ? "nova-select-dark" : ""}`}
            style={position}
            tabIndex={-1}
            role={searchable ? undefined : "combobox"}
            aria-expanded={true}
            aria-controls={listId}
            aria-activedescendant={
              filtered.length ? activeOptionId : undefined
            }
            onKeyDown={keyboard}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget) &&
                  event.relatedTarget !== trigger.current) close();
            }}>

            {searchable && (
              <div className="nova-select-search">
                <svg width="16" height="16" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="11" cy="11" r="7"/>
                  <path d="m16 16 5 5"/>
                </svg>
                <input ref={searchInput}
                  aria-label="Search options"
                  role="combobox"
                  aria-expanded={true}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={
                    filtered.length ? activeOptionId : undefined
                  }
                  placeholder="Search options..."
                  value={search}
                  onChange={event => {
                    const value = event.target.value;
                    setSearch(value);
                    const matches = options.filter(option =>
                      `${option.label} ${option.group}`
                        .toLowerCase().includes(value.toLowerCase())
                    );
                    setActive(Math.max(0,
                      matches.findIndex(option => !option.disabled)
                    ));
                  }}/>
              </div>
            )}

            <div id={listId} role="listbox"
              aria-label={props["aria-label"] || props.name || "Options"}
              className="nova-select-options">

              {filtered.map((option, index) => (
                <React.Fragment key={option.index}>
                  {option.group &&
                    filtered[index - 1]?.group !== option.group && (
                      <div className="nova-select-group">
                        {option.group}
                      </div>
                    )}

                  <button type="button"
                    role="option"
                    id={`${listId}-option-${index}`}
                    aria-selected={option.selected}
                    tabIndex={-1}
                    disabled={option.disabled}
                    data-active={active === index}
                    className="nova-select-option"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(option.index)}>
                    <span>{option.label}</span>

                    {option.selected && (
                      <svg width="17" height="17"
                        viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2">
                        <path d="m5 12 4 4L19 6"
                          strokeLinecap="round"
                          strokeLinejoin="round"/>
                      </svg>
                    )}
                  </button>
                </React.Fragment>
              ))}

              {!filtered.length && (
                <div className="nova-select-empty">
                  No matching options
                </div>
              )}
            </div>
          </div>,
          trigger.current?.closest('[role="dialog"], dialog')
            || document.body
        )}
      </div>
    );
  }
);

export default PremiumSelect;
