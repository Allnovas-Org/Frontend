import { AllnovaSignatureArrow as ArrowUpRight } from "../../../../../../shared/ui/AllnovaArrows";
import React, { useRef } from "react";
import { ArrowDown, BriefcaseBusiness, CheckCircle2, Layers3, ShieldCheck, Store } from "lucide-react";
import CatelogSection from "../../personalInfoSettings/Catelog/CatelogSection";
import { useAuthStore } from "../../../store/useAuthStore";
import { Link } from "react-router-dom";
import "./service-marketplace.css";

const ServiceCatalogue = () => {
  const userId = useAuthStore(state => state.user?.id);
  const marketplace = useRef<HTMLDivElement>(null);

  if (!userId) return null;

  const explore = () => {
    marketplace.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <main className="nova-client-marketplace">
      <div className="nova-client-marketplace-inner">
        <section className="nova-service-hero">
          <div className="nova-service-hero-copy">
            <span className="nova-service-eyebrow">
              <Store size={15}/> ALLNOVA SERVICE MARKETPLACE
            </span>

            <h1>Expert services.<br/>Clear deliverables.</h1>

            <p>
              Discover professional services, compare packages
              and find the right expertise for your next project.
            </p>

            <div className="nova-service-hero-actions">
              <button type="button" onClick={explore}>
                Explore services <ArrowDown size={17}/>
              </button>

              <Link to="/clients">
                Find talent <ArrowUpRight size={16}/>
              </Link>
            </div>
          </div>

          <div className="nova-market-art" aria-hidden="true">
            <div className="nova-market-orbit orbit-one"/>
            <div className="nova-market-orbit orbit-two"/>
            <div className="nova-market-floating market-back">
              <Layers3 size={30}/>
              <i/><i/><i/>
            </div>
            <div className="nova-market-floating market-front">
              <div className="nova-market-cover">
                <BriefcaseBusiness size={43} strokeWidth={1.4}/>
              </div>
              <i/><i/>
              <div className="nova-market-card-footer">
                <span/><CheckCircle2 size={22}/>
              </div>
            </div>
            <div className="nova-market-check">
              <ShieldCheck size={29}/>
            </div>
          </div>
        </section>

        <section className="nova-market-benefits">
          {[
            {
              Icon: Layers3,
              title: "Compare packages",
              description: "Choose the deliverables that fit your needs.",
            },
            {
              Icon: ShieldCheck,
              title: "Professional services",
              description: "Discover offerings from approved freelancers.",
            },
            {
              Icon: BriefcaseBusiness,
              title: "Manage your requests",
              description: "Track requests and accepted contracts.",
            },
          ].map(({ Icon, title, description }) => (
            <div key={title}>
              <span className="nova-market-benefit-icon">
                <Icon size={22} strokeWidth={1.7}/>
              </span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </section>

        <div ref={marketplace} className="nova-market-listings">
          <CatelogSection userId={userId} clientView/>
        </div>
      </div>
    </main>
  );
};

export default ServiceCatalogue;
