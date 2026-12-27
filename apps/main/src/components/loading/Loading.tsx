import React from "react";
import "./loading.css";

type LoadingProps = {
  label?: string;
};

export function PageLoader({
  label = "Loading Allnova",
}: LoadingProps) {
  return (
    <div
      className="allnova-page-loader"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="allnova-loader-content">

        <div className="allnova-orbit">
          <div className="allnova-orbit-ring"/>
          <div className="allnova-orbit-logo">
            <img
              src="/allnova-icon-192-v1.png"
              alt=""
              draggable={false}
            />
          </div>
        </div>

        <img
          className="allnova-loading-wordmark"
          src="/images/allnova.png"
          alt="Allnova"
          draggable={false}
        />

        <div className="allnova-loading-track">
          <div/>
        </div>

        <span className="allnova-sr-only">
          {label}
        </span>

      </div>
    </div>
  );
}

export function InlineLoader({
  label = "Loading",
}: LoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="allnova-inline-loader"
    >
      <span
        className="allnova-small-spinner"
        aria-hidden="true"
      />
      <span className="allnova-sr-only">
        {label}
      </span>
    </div>
  );
}

export function Skeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`allnova-skeleton ${className}`}
    />
  );
}

type SkeletonVariant =
  | "cards"
  | "feed"
  | "profile"
  | "list"
  | "form"
  | "messages";

export function ContentSkeleton({
  variant = "list",
  count = 3,
  label = "Loading content",
}: LoadingProps & {
  variant?: SkeletonVariant;
  count?: number;
}) {
  const items = Array.from({
    length: Math.max(1, Math.min(count, 12))
  });

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="allnova-content-skeleton"
    >
      <span className="allnova-sr-only">
        {label}
      </span>

      {variant === "profile" && (
        <div className="allnova-skeleton-card">
          <Skeleton className="h-28 w-full rounded-xl"/>
          <Skeleton className="h-16 w-16 rounded-full"/>
          <Skeleton className="h-5 w-2/5"/>
          <Skeleton className="h-3 w-1/3"/>
          <Skeleton className="h-3 w-full"/>
          <Skeleton className="h-3 w-3/4"/>
        </div>
      )}

      {variant === "cards" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((_, index) => (
            <div
              key={index}
              className="allnova-skeleton-card"
            >
              <Skeleton className="h-24 w-full rounded-xl"/>
              <Skeleton className="h-5 w-3/4"/>
              <Skeleton className="h-3 w-full"/>
              <Skeleton className="h-3 w-2/3"/>
              <Skeleton className="h-9 w-full rounded-lg"/>
            </div>
          ))}
        </div>
      )}

      {variant === "feed" && (
        <div className="space-y-4">
          {items.map((_, index) => (
            <div
              key={index}
              className="allnova-skeleton-card"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 shrink-0 rounded-full"/>
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/5"/>
                  <Skeleton className="h-3 w-1/4"/>
                </div>
              </div>

              <Skeleton className="h-5 w-3/4"/>
              <Skeleton className="h-3 w-full"/>
              <Skeleton className="h-3 w-full"/>
              <Skeleton className="h-3 w-2/3"/>

              <div className="flex gap-5 border-t border-gray-100 pt-3">
                <Skeleton className="h-5 w-14"/>
                <Skeleton className="h-5 w-14"/>
                <Skeleton className="h-5 w-14"/>
              </div>
            </div>
          ))}
        </div>
      )}

      {variant === "form" && (
        <div className="allnova-skeleton-card">
          <Skeleton className="h-6 w-1/3"/>
          {items.map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-1/4"/>
              <Skeleton className="h-11 w-full rounded-lg"/>
            </div>
          ))}
        </div>
      )}

      {(variant === "list" || variant === "messages") && (
        <div className="space-y-3">
          {items.map((_, index) => (
            <div
              key={index}
              className="allnova-skeleton-card"
            >
              <div className="flex items-center gap-4">
                <Skeleton
                  className={`h-11 w-11 shrink-0 ${
                    variant === "messages"
                      ? "rounded-full"
                      : "rounded-xl"
                  }`}
                />

                <div className="min-w-0 flex-1 space-y-3">
                  <Skeleton className="h-4 w-2/5"/>
                  <Skeleton className="h-3 w-4/5"/>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PageLoader;
