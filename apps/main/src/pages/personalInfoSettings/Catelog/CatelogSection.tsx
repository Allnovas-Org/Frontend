import ServiceOrderRequest from "./ServiceOrderRequest";
import ServiceOrders from "./ServiceOrders";
import type { CatalogueTier } from "../../../services/catalogue.service";
import { InlineLoader, ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { Plus, Pencil, Search, Store } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Pagination from "../../../components/Pagination";
import ServiceCard from "../../../components/ServiceCard";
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

function CatalogueCard({ service, userId, onView }: { service: CatalogueService; userId: string; onView: () => void }) {
  const { images, failed } = useServiceImages(service, userId);
  const tier = service.pricing.find((item) => item.tier === "Basic");
  return <div>
    <ServiceCard service={{
      id: service.id, image: images[0] || "", title: service.title || "Untitled draft",
      deliveryTime: tier?.deliveryTime || "", price: tier?.price || null,
    }} onView={onView} />

    {failed && <p role='alert' className='text-sm text-red-600'>Could not load catalogue images.</p>}
  </div>;
}


function CataloguePreview({ service, userId, clientView }: {
  service: CatalogueService;
  userId: string;
  clientView: boolean;
}) {
  const [orderTier, setOrderTier] = useState<CatalogueTier | null>(null);
  const { images, failed } = useServiceImages(service, userId);
  return <>
    <GigPreviewHeader seller={{ gigTitle: service.title, name: service.seller_name, avatarUrl: "" }} />
    {images.length > 0 && <ImageCarousel images={images} />}
    {failed && <p role='alert' className='text-sm text-red-600'>Could not load catalogue images.</p>}
    <section className='mt-10'>
      <h2 className='text-lg font-semibold mb-2'>About this service</h2>
      <p className='text-gray-700 mb-4'>{service.description || service.summary}</p>

      <PricingTable
        tiers={service.pricing}
        onOrder={clientView ? setOrderTier : undefined}
      />

      {clientView && orderTier && (
        <ServiceOrderRequest
          key={orderTier.tier}
          service={service}
          tier={orderTier}
          onClose={() => setOrderTier(null)}
        />
      )}

      <GigExtras data={{
        requirements: [service.requirements.general, service.requirements.additional].filter(Boolean),
        specificRequirements: (service.requirements.specific || []).map((item) =>
          item.label + (item.required ? " (Required)" : "")),
        workflow: service.process ? [service.process] : [],
        faqs: service.faqs.map((item) => ({ question: item.q, answer: item.a })),
      }} />
      <div className='mt-12'><h2 className='text-2xl font-bold mb-6 text-gray-800'>Client Ratings</h2><p>No service reviews available.</p></div>
    </section>
  </>;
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
  const [publication, setPublication] = useState("all");
  const [selected, setSelected] = useState<CatalogueService | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState<number>();
  const [subcategory, setSubcategory] = useState<number>();
  const taxonomy = useTaxonomy();
  const allServices = query.data ?? [];
  const publishedCount = allServices.filter(item => item.published).length;
  const services = allServices.filter(service => {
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

  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h3 className="text-xl font-semibold">
          {clientView ? "Discover professional services" : "My service catalogue"}
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          {clientView
            ? "Find the right service for your project."
            : "Create, manage and showcase your professional services."}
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
      <div className="grid grid-cols-3 gap-3">
        {[
          ["Total services", allServices.length],
          ["Published", publishedCount],
          ["Unpublished", allServices.length - publishedCount],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border p-4">
            <p className="text-2xl font-semibold">{value}</p>
            <p className="mt-2 text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>
    )}

    <label className="flex items-center gap-3 rounded-xl border p-3">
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
      <div className="flex flex-wrap gap-2 border-b">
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

    <ServiceOrders userId={userId} clientView={clientView} />

    {clientView && <div className='flex flex-wrap gap-3 mb-4'>
      <select aria-label='Filter services by category' disabled={taxonomy.isPending || taxonomy.isError} value={category ?? ""} onChange={(event) => { setCategory(event.target.value ? Number(event.target.value) : undefined); setSubcategory(undefined); setPage(1); }} className='border border-gray-200 rounded-lg px-4 py-2 text-sm'><option value=''>All categories</option>{taxonomy.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
      {category && <select aria-label='Filter services by subcategory' value={subcategory ?? ""} onChange={(event) => { setSubcategory(event.target.value ? Number(event.target.value) : undefined); setPage(1); }} className='border border-gray-200 rounded-lg px-4 py-2 text-sm'><option value=''>All subcategories</option>{taxonomy.data?.find((item) => item.id === category)?.subcategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>}
      {taxonomy.isPending && <InlineLoader label="Loading categories..."/>}
      {taxonomy.isError && <span role='alert' className='text-red-600'>Could not load categories. <button className='underline' onClick={() => void taxonomy.refetch()}>Retry</button></span>}
    </div>}
    {query.isPending && <ContentSkeleton variant="form" label="Loading catalogues..."/>}
    {notice && <p role='status' className='text-sm text-green-700'>{notice}</p>}
    {query.isError && <p role='alert'>Could not load catalogues. <button className='underline' onClick={() => void query.refetch()}>Retry</button></p>}
    {query.isSuccess && !allServices.length && (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed p-10 text-center">
        <Store size={32} className="text-[#650b83]"/>
        <h4 className="font-semibold">
          {clientView ? "No services available yet" : "Create your first service"}
        </h4>
        <p className="max-w-sm text-sm text-gray-500">
          {clientView
            ? "Published professional services will appear here."
            : "Turn your expertise into a clear offering with pricing and deliverables."}
        </p>
        {!clientView && onCreate && (
          <button type="button" onClick={() => onCreate(null)}
            className="rounded-xl bg-[#650b83] px-5 py-3 text-sm font-medium text-white">
            Create service
          </button>
        )}
      </div>
    )}
    {!query.isPending && !query.isError && Boolean(query.data?.length) && !services.length && <p className='text-sm text-gray-500'>No services match these filters.</p>}
    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
      {services.slice((page - 1) * 6, page * 6).map((service) =>
        <article key={service.id} className="overflow-hidden rounded-xl border">
          <CatalogueCard service={service} userId={userId}
            onView={() => { setError(""); setSelected(service); }}/>
          {!clientView && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t p-3">
              <span className="text-xs text-gray-500">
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
    {selected && <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40'>
      <div className='relative w-[96vw] max-w-6xl bg-white rounded-2xl shadow-xl py-8 px-4 sm:px-8 lg:px-16 overflow-y-auto max-h-[96vh]'>
        <button className='absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700' onClick={() => setSelected(null)} aria-label='Close'>&times;</button>
        <CataloguePreview key={selected.id} service={selected} userId={userId} clientView={clientView} />
        {error && <p role='alert' className='text-sm text-red-600'>{error}</p>}
        {!clientView && <div className='flex gap-2 mt-4'>
          <button type='button' className='border rounded-lg px-4 py-2' disabled={busy} onClick={() => onCreate?.(selected)}>Edit</button>
          <button type='button' className='border rounded-lg px-4 py-2' disabled={busy} onClick={() => void togglePublished()}>{selected.published ? "Unpublish" : "Publish"}</button>
          <button type='button' className='border rounded-lg px-4 py-2' disabled={busy} onClick={() => void remove()}>Delete</button>
        </div>}
      </div>
    </div>}
    {total > 1 && <div className='flex justify-start mt-4'><Pagination current={page} total={total} onPageChange={setPage} /></div>}
  </div>;
};

export default CatelogSection;
