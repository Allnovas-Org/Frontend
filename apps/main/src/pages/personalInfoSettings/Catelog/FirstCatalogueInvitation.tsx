import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import React from "react";
import { CheckCircle2, Check, Layers, Wallet, Globe, Store, Flag, UserRound } from "lucide-react";
import "./catalogue-launch.css";

interface Props {
  onCreate: () => void;
  onSkip: () => void;
}

export default function FirstCatalogueInvitation({
  onCreate,
  onSkip,
}: Props) {
  return (
    <main className="nova-launch">
      <div className="nova-launch-shell">
        <header className="nova-launch-top">
          <span>ALLNOVA / YOUR JOURNEY</span>
          <span className="nova-launch-completed">
            <CheckCircle2 size={16}/> Profile completed
          </span>
        </header>

        <div className="nova-launch-art" aria-hidden="true">
          <div className="nova-launch-glow"/>
          <div className="nova-launch-orbit"/>

          <div className="nova-launch-profile-card">
            <div className="nova-launch-avatar">
              <UserRound size={26}/>
            </div>
            <i/><i/>
            <div className="nova-launch-verified">
              <Check size={16}/> Profile ready
            </div>
          </div>

          <div className="nova-launch-service-card">
            <div className="nova-launch-cover">
              <div className="nova-launch-sculpture"/>
              <Store size={30}/>
            </div>
            <strong>Your professional service</strong>
            <i/><i/>
            <div className="nova-launch-card-button">
              Explore service
            </div>
          </div>

          <div className="nova-launch-check">
            <Check size={28}/>
          </div>

          {Array.from({length: 14}, (_, index) => (
            <span
              key={index}
              className="nova-launch-confetti"
              style={{
                left: `${8 + (index * 23) % 85}%`,
                top: `${10 + (index * 37) % 80}%`,
                animationDelay: `${index * 65}ms`,
              }}
            />
          ))}
        </div>

        <section className="nova-launch-intro">
          <span className="nova-launch-kicker">
            THE NEXT CHAPTER STARTS HERE
          </span>
          <h1>
            Your talent. Your business.
            <span>Your next chapter.</span>
          </h1>
          <p>
            Your professional profile is ready. Now give clients
            something extraordinary to discover.
          </p>
        </section>

        <div className="nova-launch-progress">
          <CheckCircle2 size={23}/>
          <div className="nova-launch-progress-done">
            <span>Profile completed</span>
            <i/>
          </div>
          <div className="nova-launch-progress-next">
            <span>Launch your service</span>
            <i/>
          </div>
          <Flag size={21}/>
        </div>

        <section className="nova-launch-action">
          <h2>Turn what you do into what you sell.</h2>
          <p>Build your first professional service catalogue.</p>

          <div className="nova-launch-benefits">
            {[
              { Icon: Layers, text: "Package your skills" },
              { Icon: Wallet, text: "Set your price" },
              { Icon: Globe, text: "Reach clients" },
            ].map(({ Icon, text }) => (
              <div key={text}>
                <Icon size={24} strokeWidth={1.7}/>
                <span>{text}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="nova-launch-primary"
            onClick={onCreate}
          >
            Create my first service
            <ArrowRight size={19}/>
          </button>
        </section>

        <button
          type="button"
          className="nova-launch-skip"
          onClick={onSkip}
        >
          Explore my dashboard instead
        </button>

        <p className="nova-launch-note">
          Create and save services at any time.
          Identity verification is required before publishing.
        </p>
      </div>
    </main>
  );
}
