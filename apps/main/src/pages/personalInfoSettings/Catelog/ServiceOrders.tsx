import * as React from "react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, ChevronDown } from "lucide-react";
import {
  getServiceOrders,
  decideServiceOrder,
  type ServiceOrder,
} from "../../../services/catalogue.service";
import { getApiErrorMessage } from "../../../utils/apiError";

type Decision = "accepted" | "declined" | "cancelled";

export default function ServiceOrders({
  userId, clientView,
}: {
  userId: string;
  clientView: boolean;
}) {
  const client = useQueryClient();
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const [confirmation, setConfirmation] =
    useState<{ order: ServiceOrder; decision: Decision } | null>(null);

  const query = useQuery({
    queryKey: ["service-orders", userId, page],
    queryFn: () => getServiceOrders(page),
    enabled: expanded,
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: ({ order, decision }: {
      order: ServiceOrder; decision: Decision;
    }) => decideServiceOrder(order.id, decision),
    onSuccess: async () => {
      setConfirmation(null);
      await client.invalidateQueries({ queryKey: ["service-orders", userId] });
    },
  });

  return (
    <section className="nova-service-orders">
      <button type="button" aria-expanded={expanded}
        onClick={() => setExpanded(value => !value)}
        className="flex w-full items-center justify-between gap-3 text-left">
        <span className="nova-orders-heading">
          <span className="nova-metric-icon nova-tone-purple">
            <ClipboardList size={22}/>
          </span>
          <span>
            <strong>{clientView ? "My service orders" : "Service orders"}</strong>
            <small>{clientView
              ? "Track your requests and contracts"
              : "Manage incoming client requests"}</small>
          </span>
        </span>
        <span className="nova-orders-action">
          {expanded ? "Hide orders" : "View orders"}
          <ChevronDown size={16} className={expanded ? "is-expanded" : ""}/>
        </span>
      </button>

      {expanded && (
        <div className="mt-5 space-y-4">
          {query.isPending && <p>Loading orders...</p>}

          {query.isError && (
            <p role="alert" className="text-sm text-red-600">
              Could not load orders.{" "}
              <button type="button" className="underline"
                onClick={() => void query.refetch()}>Retry</button>
            </p>
          )}

          {query.data?.results.length === 0 && (
            <p className="text-sm text-gray-500">No service orders yet.</p>
          )}

          {query.data?.results.map(order => {
            const item = order.package_snapshot;

            return (
              <article key={order.id} className="space-y-3 rounded-xl border p-4">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h4 className="font-semibold">{item.title}</h4>
                    <p className="text-xs text-gray-500">
                      {clientView ? order.seller_name : order.buyer_name}
                      {" · "}{item.tier}
                    </p>
                  </div>
                  <span className="font-semibold text-[#650b83]">
                    {item.currency} {item.price}
                  </span>
                </div>

                <p className="text-sm">
                  Delivery: {item.deliveryTime} ·{" "}
                  {order.engagement_status ??
                    (order.status === "converted" ? "Contract created" : order.status)}
                </p>

                <details className="rounded-lg bg-gray-50 p-3">
                  <summary className="cursor-pointer text-sm font-medium">
                    View order brief and deliverables
                  </summary>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm">
                    {order.brief}
                  </p>
                  <ul className="mt-3 list-disc pl-5 text-sm">
                    {item.features.map((feature, i) => <li key={i}>{feature}</li>)}
                  </ul>
                </details>

                {order.status === "requested" && (
                  <div className="flex flex-wrap gap-2">
                    {(clientView
                      ? ["cancelled"] as Decision[]
                      : ["accepted", "declined"] as Decision[]
                    ).map(decision => (
                      <button key={decision} type="button"
                        disabled={mutation.isPending}
                        onClick={() => setConfirmation({ order, decision })}
                        className={`rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
                          decision === "accepted"
                            ? "bg-[#650b83] text-white"
                            : "text-gray-700"
                        }`}>
                        {decision === "accepted" ? "Accept order"
                          : decision === "declined" ? "Decline" : "Cancel request"}
                      </button>
                    ))}
                  </div>
                )}

                {order.engagement_id && (
                  <a className="inline-block text-sm font-semibold text-[#650b83] underline"
                    href={clientView
                      ? `/clients/projects/${order.job_id}`
                      : `/applicants/work-history/${order.engagement_id}`}>
                    Open contract
                  </a>
                )}

                {confirmation?.order.id === order.id && (
                  <div className="space-y-3 rounded-lg bg-purple-50 p-3 text-sm">
                    <p>
                      {confirmation.decision === "accepted"
                        ? "Accept this package at the displayed price? A contract and milestone will be created. No payment will be initiated."
                        : "Confirm this order decision?"}
                    </p>
                    <div className="flex gap-3">
                      <button type="button" disabled={mutation.isPending}
                        className="rounded-lg bg-[#650b83] px-3 py-2 text-white"
                        onClick={() => mutation.mutate(confirmation)}>
                        {mutation.isPending ? "Processing..." : "Confirm"}
                      </button>
                      <button type="button" disabled={mutation.isPending}
                        onClick={() => setConfirmation(null)}>
                        Back
                      </button>
                    </div>
                    {mutation.isError && (
                      <p role="alert" className="text-red-600">
                        {getApiErrorMessage(mutation.error, "Could not update order.")}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}

          {(query.data?.next || page > 1) && (
            <div className="flex items-center justify-between text-sm">
              <button type="button" disabled={page === 1}
                onClick={() => setPage(p => p - 1)}>Previous</button>
              <span>Page {page}</span>
              <button type="button" disabled={!query.data?.next}
                onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
