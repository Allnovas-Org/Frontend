import { AllnovaSignatureArrow as ArrowUpRight } from "../../../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../../../shared/ui/PremiumSelect";
import { useSearchParams as useServiceSearchParams } from "react-router-dom";
import WorkspaceArtwork from "../WorkspaceArtwork";
import { Layers3, Globe2, FileText } from "lucide-react";
import "../workspace-premium.css";
import ServiceOrderRequest from "./ServiceOrderRequest";
import ServiceOrders from "./ServiceOrders";
import type { CatalogueTier } from "../../../services/catalogue.service";
import { InlineLoader, ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { Plus, Pencil, Search, Store } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Pagination from "../../../components/Pagination";
import { Clock, UserRound, Package, X } from "lucide-react";
import "./marketplace-premium.css";
import GigPreviewHeader from "./GigPreviewHeader";
import ImageCarousel from "./ImageCarousel";
import PricingTable from "./PricingTable";
import GigExtras from "./GigExtras";
import { getApiErrorMessage } from "../../../utils/apiError";
import { deleteCatalogue, getCatalogue, getCatalogueImage, setCataloguePublished, type CatalogueService } from "../../../services/catalogue.service";
import { useTaxonomy } from "../../../hooks/useTaxonomy";

function useServiceImages(service: CatalogueService, userId: string) {
  const query = useQuery({
    queryKey: ["catalogue-images", userId, service.id, service.updated_at],
    queryFn: () => Promise.all(service.image_ids.map((id) => getCatalogueImage(service.id, id))),
    enabled: service.image_ids.length > 0,
    retry: false,
  });
  const [images, setImages] = useState<string[]>([]);
  useEffect(() => {
    const urls = (query.data || []).map((image) => URL.createObjectURL(image));
    setImages(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [query.data]);
  return { images, failed: query.isError };
}

function CatalogueCard({ service, userId, onView }: {
  service: CatalogueService;
  userId: string;
  onView: () => void;
}) {
  const { images, failed } = useServiceImages(service, userId);
  const tier = [...service.pricing]
    .filter(item => Number(item.price) > 0 && Number.isFinite(Number(item.price)))
    .sort((a, b) => Number(a.price) - Number(b.price))[0];

  return <div className="nova-market-card">
    <button type="button" className="nova-card-cover" onClick={onView}
      aria-label={`View ${service.title || "service"}`}>
      {images[0] ? <img src={images[0]} alt={service.title} loading="lazy"/>
        : <Package size={38} strokeWidth={1.3}/>}
      {images.length > 1 && <span>{images.length} images</span>}
    </button>
    <div className="nova-card-content">
      <div className="nova-card-seller">
        <span><UserRound size={15}/></span>
        <strong>{service.seller_name || "Service provider"}</strong>
      </div>
      {service.category && <small className="nova-card-category">{service.category}</small>}
      <button type="button" className="nova-card-title" onClick={onView}>
        {service.title || "Untitled draft"}
      </button>
      {service.summary && <p className="nova-card-summary">{service.summary}</p>}
      {tier?.deliveryTime && <div className="nova-card-delivery">
        <Clock size={15}/> {tier.deliveryTime} delivery
      </div>}
      {failed && <small>Images unavailable</small>}
      <div className="nova-card-bottom">
        <div><small>Starting from</small>
          <strong>{tier ? new Intl.NumberFormat("en-US", {
            style: "currency", currency: "USD"
          }).format(Number(tier.price)) : "Not set"}</strong>
        </div>
        <button type="button" onClick={onView} aria-label="View service">
          View service <ArrowUpRight size={15}/>
        </button>
      </div>
    </div>
  </div>;
}

function CataloguePreview({ service, userId, clientView }: {
  service: CatalogueService;
  userId: string;
  clientView: boolean;
}) {
  const [orderTier, setOrderTier] = useState<CatalogueTier | null>(null);
  const { images, failed } = useServiceImages(service, userId);

  if (clientView && orderTier) {
    return <ServiceOrderRequest key={orderTier.tier}
      service={service} tier={orderTier}
      onClose={() => setOrderTier(null)}/>;
  }

  return <div className="nova-service-detail">
    <div className="nova-detail-main">
      <GigPreviewHeader seller={{
        gigTitle: service.title,
        name: service.seller_name,
        avatarUrl: ""
      }}/>
      {images.length > 0 && <ImageCarousel images={images}/>}
      {failed && <p role="alert">Could not load service images.</p>}
      <section className="nova-detail-about">
        <h2>About this service</h2>
        <p>{service.description || service.summary}</p>
      </section>
      <GigExtras data={{
        requirements: [service.requirements.general, service.requirements.additional].filter(Boolean),
        specificRequirements: (service.requirements.specific || []).map(item =>
          item.label + (item.required ? " (Required)" : "")),
        workflow: service.process ? [service.process] : [],
        faqs: service.faqs.map(item => ({ question: item.q, answer: item.a })),
      }}/>
      <section className="nova-detail-reviews">
        <h2>Client reviews</h2>
        <p>No service reviews available yet.</p>
      </section>
    </div>
    <aside className="nova-detail-packages">
      <PricingTable tiers={service.pricing}
        onOrder={clientView ? setOrderTier : undefined}/>
    </aside>
  </div>;
}

interface CatelogSectionProps {
  userId: string;
  showEdit?: boolean;
  clientView?: boolean;
  notice?: string;
  onCreate?: (service: CatalogueService | null) => void;
}

const CatelogSection: React.FC<CatelogSectionProps> = ({ userId, clientView = false, notice, onCreate }) => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["catalogue", userId], queryFn: getCatalogue, retry: false });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [priceBand, setPriceBand] = useState("all");
  const [publication, setPublication] = useState("all");
  const [selected, setSelected] = useState<CatalogueService | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState<number>();
  const [subcategory, setSubcategory] = useState<number>();
  const taxonomy = useTaxonomy();
  const allServices = query.data ?? [];
  const [serviceParams, setServiceParams] = useServiceSearchParams();
  const requestedService = clientView ? serviceParams.get("service") : null;

  useEffect(() => {
    if (!requestedService || !query.isSuccess) return;

    const match = allServices.find(
      item => item.id === requestedService && item.published
    );

    if (match) {
      setError("");
      setSelected(match);
    }

    setServiceParams(previous => {
      const next = new URLSearchParams(previous);
      next.delete("service");
      return next;
    }, { replace: true });
  }, [requestedService, query.isSuccess, query.data, setServiceParams]);

  const publishedCount = allServices.filter(item => item.published).length;
  const services = allServices.filter(service => {
    if (clientView && !service.published) return false;

    if (clientView && priceBand !== "all") {
      const prices = service.pricing
        .map(tier => Number(tier.price))
        .filter(price => Number.isFinite(price) && price > 0);

      if (!prices.length) return false;

      const minimum = Math.min(...prices);

      if (priceBand === "under100" && minimum >= 100) return false;
      if (priceBand === "100to500" && (minimum < 100 || minimum > 500)) return false;
      if (priceBand === "over500" && minimum <= 500) return false;
    }
    const term = search.trim().toLowerCase();
    return (!category || service.professional_category === category)
      && (!subcategory || service.professional_subcategory === subcategory)
      && (!term || [service.title, service.summary, service.category, service.seller_name]
        .some(value => String(value || "").toLowerCase().includes(term)))
      && (clientView || publication === "all"
        || (publication === "published" ? service.published : !service.published));
  });
  const total = Math.ceil(services.length / 6);

  useEffect(() => {
    setPage(previous => Math.min(previous, Math.max(1, total)));
  }, [total]);

  useEffect(() => {
    if (!selected) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [Boolean(selected)]);

  const togglePublished = async () => {
    if (!selected || busy) return;
    setBusy(true);
    setError("");
    try {
      const updated = await setCataloguePublished(selected.id, !selected.published);
      setSelected(updated);
      await queryClient.invalidateQueries({ queryKey: ["catalogue", userId] });
    } catch (failure) {
      setError(getApiErrorMessage(failure, "Could not update publication status."));
    } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!selected || busy || !window.confirm("Delete this catalogue?")) return;
    setBusy(true);
    setError("");
    try {
      await deleteCatalogue(selected.id);
      await queryClient.invalidateQueries({ queryKey: ["catalogue", userId] });
      setSelected(null);
      setPage(1);
    } catch (failure) {
      setError(getApiErrorMessage(failure, "Could not delete the catalogue."));
    } finally { setBusy(false); }
  };

  return <div className={`space-y-5 nova-service-workspace ${clientView ? "nova-service-discovery" : "nova-service-owner"}`}>
    <header className="nova-workspace-header flex flex-wrap items-start justify-between gap-4">
      <div>
        <span className="nova-workspace-kicker">
          {clientView ? "SERVICE MARKETPLACE" : "YOUR SERVICE BUSINESS"}
        </span>
        <h3 className="text-xl font-semibold">
          {clientView ? "Discover professional services" : "Your services"}
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          {clientView
            ? "Find the right service for your project."
            : "Build, showcase and manage your professional offerings."}
        </p>
      </div>
      {!clientView && onCreate && (
        <button type="button"
          onClick={() => onCreate(null)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#650b83] px-5 py-3 text-sm font-medium text-white">
          <Plus size={17}/> Create service
        </button>
      )}
    </header>

    {!clientView && query.isSuccess && (
      <div className="nova-workspace-metrics">
        {[
          { label: "Total services", value: allServices.length, Icon: Layers3, tone: "purple" },
          { label: "Published", value: publishedCount, Icon: Globe2, tone: "green" },
          { label: "Unpublished", value: allServices.length - publishedCount, Icon: FileText, tone: "amber" },
        ].map(({ label, value, Icon, tone }) => (
          <div key={label} className="nova-workspace-metric">
            <span className={`nova-metric-icon nova-tone-${tone}`}>
              <Icon size={19} strokeWidth={1.8}/>
            </span>
            <strong>{value}</strong>
            <span className="nova-metric-label">{label}</span>
          </div>
        ))}
      </div>
    )}

    <div className="nova-workspace-toolbar">
    <label className="nova-workspace-search flex items-center gap-3">
      <Search size={18} className="text-gray-400"/>
      <input
        aria-label="Search services"
        placeholder={clientView ? "Search professional services..." : "Search your services..."}
        value={search}
        onChange={event => {
          setSearch(event.target.value);
          setPage(1);
        }}
        className="min-w-0 flex-1 bg-transparent text-sm outline-none"
      />
    </label>

    {!clientView && (
      <div className="nova-workspace-filters">
        {[
          ["all", "All services"],
          ["published", "Published"],
          ["unpublished", "Unpublished"],
        ].map(([value, label]) => (
          <button key={value} type="button"
            aria-pressed={publication === value}
            onClick={() => {
              setPublication(value);
              setPage(1);
            }}
            className={`border-b-2 px-3 py-3 text-sm ${
              publication === value
                ? "border-[#650b83] font-medium text-[#650b83]"
                : "border-transparent text-gray-500"
            }`}>
            {label}
          </button>
        ))}
      </div>
    )}

    {clientView && <div className="nova-market-filter-row">
      <AllnovaPremiumSelect aria-label="Starting price in USD"
        value={priceBand}
        onChange={event => {
          setPriceBand(event.target.value);
          setPage(1);
        }}>
        <option value="all">Any budget (USD)</option>
        <option value="under100">Under $100</option>
        <option value="100to500">$100 – $500</option>
        <option value="over500">Over $500</option>
      </AllnovaPremiumSelect>
      <AllnovaPremiumSelect aria-label='Filter services by category' disabled={taxonomy.isPending || taxonomy.isError} value={category ?? ""} onChange={(event) => { setCategory(event.target.value ? Number(event.target.value) : undefined); setSubcategory(undefined); setPage(1); }} className='border border-gray-200 rounded-lg px-4 py-2 text-sm'><option value=''>All categories</option>{taxonomy.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</AllnovaPremiumSelect>
      {category && <AllnovaPremiumSelect aria-label='Filter services by subcategory' value={subcategory ?? ""} onChange={(event) => { setSubcategory(event.target.value ? Number(event.target.value) : undefined); setPage(1); }} className='border border-gray-200 rounded-lg px-4 py-2 text-sm'><option value=''>All subcategories</option>{taxonomy.data?.find((item) => item.id === category)?.subcategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</AllnovaPremiumSelect>}
      {taxonomy.isPending && <InlineLoader label="Loading categories..."/>}
      {taxonomy.isError && <span role='alert' className='text-red-600'>Could not load categories. <button className='underline' onClick={() => void taxonomy.refetch()}>Retry</button></span>}
    </div>}

    </div>

    <ServiceOrders userId={userId} clientView={clientView} />

    {query.isPending && <ContentSkeleton variant="form" label="Loading catalogues..."/>}
    {notice && <p role='status' className='text-sm text-green-700'>{notice}</p>}
    {query.isError && <p role='alert'>Could not load catalogues. <button className='underline' onClick={() => void query.refetch()}>Retry</button></p>}
    {query.isSuccess && !allServices.length && (
      <div className="nova-workspace-empty">
        <WorkspaceArtwork/>
        <h4 className="font-semibold">
          {clientView ? "No services available yet" : "Turn your expertise into opportunity."}
        </h4>
        <p className="max-w-sm text-sm text-gray-500">
          {clientView
            ? "Published professional services will appear here."
            : "Package your skills into a professional service that clients can discover and request."}
        </p>
        {!clientView && onCreate && (
          <button type="button" onClick={() => onCreate(null)}
            className="rounded-xl bg-[#650b83] px-5 py-3 text-sm font-medium text-white">
            <Plus size={16}/> Create your first service
          </button>
        )}
      </div>
    )}
    {!query.isPending && !query.isError && Boolean(query.data?.length) && !services.length && <div className="nova-workspace-empty nova-workspace-no-results">
      <Search size={28}/>
      <h4>No matching services</h4>
      <p>Try a different search or reset your filters.</p>
      <button type="button" className="nova-workspace-secondary"
        onClick={() => {
          setSearch("");
          setPriceBand("all");
          setPublication("all");
          setCategory(undefined);
          setSubcategory(undefined);
          setPage(1);
        }}>Clear filters</button>
    </div>}
    {query.isSuccess && services.length > 0 && (
      <p className="nova-result-count">{services.length} {services.length === 1 ? "service" : "services"} available</p>
    )}
    <div className="nova-market-grid">
      {services.slice((page - 1) * 6, page * 6).map((service) =>
        <article key={service.id} className="nova-service-card overflow-hidden rounded-xl">
          <CatalogueCard service={service} userId={userId}
            onView={() => { setError(""); setSelected(service); }}/>
          {!clientView && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t p-3">
              <span className={`nova-service-status ${service.published ? "is-published" : ""}`}>
                {service.published ? "Published" : "Unpublished"}
              </span>
              <div className="flex gap-2">
                <button type="button"
                  onClick={() => { setError(""); setSelected(service); }}
                  className="rounded-lg border px-3 py-2 text-xs">
                  Manage
                </button>
                {onCreate && (
                  <button type="button"
                    onClick={() => onCreate(service)}
                    className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs">
                    <Pencil size={13}/> Edit
                  </button>
                )}
              </div>
            </div>
          )}
        </article>)}
    </div>
    {selected && <div className="nova-detail-overlay"
      onClick={event => {
        if (event.target === event.currentTarget && !busy) setSelected(null);
      }}>
      <div className="nova-detail-dialog" role="dialog"
        aria-modal="true" aria-label="Service details">
        <header className="nova-detail-topbar">
          <span><Package size={17}/> Service details</span>
          <button type="button" disabled={busy}
            onClick={() => setSelected(null)} aria-label="Close service details">
            <X size={21}/>
          </button>
        </header>
        <div className="nova-detail-scroll">
        <CataloguePreview key={selected.id} service={selected} userId={userId} clientView={clientView} />
        {error && <p role='alert' className='text-sm text-red-600'>{error}</p>}
        {!clientView && <div className='flex gap-2 mt-4'>
          <button type='button' className='border rounded-lg px-4 py-2' disabled={busy} onClick={() => onCreate?.(selected)}>Edit</button>
          <button type='button' className='border rounded-lg px-4 py-2' disabled={busy} onClick={() => void togglePublished()}>{selected.published ? "Unpublish" : "Publish"}</button>
          <button type='button' className='border rounded-lg px-4 py-2' disabled={busy} onClick={() => void remove()}>Delete</button>
        </div>}
        </div>
      </div>
    </div>}
    {total > 1 && <div className='flex justify-start mt-4'><Pagination current={page} total={total} onPageChange={setPage} /></div>}
  </div>;
};

export default CatelogSection;
