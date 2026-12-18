import { useState } from "react";
import { CreatePostInput } from "../../../../components/dashboard/community/feed/CreatePostInput";
import { FilterPills } from "../../../../components/dashboard/community/filter-pills/FilterPills";
import { PostCard } from "../../../../components/dashboard/community/post-card/PostCard";
import { CommunityRightRail } from "../../../../components/dashboard/community/right-rail/CommunityRightRail";
import { PostComposerModal } from "../../../../components/dashboard/community/post-composer/PostComposerModal";
import {
  upcomingEvents,
  trendingTopics,
  suggestedConnections,
  hiringNowJobs,
  feedCategoryOptions,
} from "./data/mockFeedData";
import { useCommunityState } from "../communityState";

const currentUser = { name: "Adeyemi Aduke", avatarUrl: undefined };

export function CommunityFeedPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { posts } = useCommunityState();
  const filteredPosts = posts.filter((post) =>
    (activeCategory === "All" || post.categories?.includes(activeCategory)) &&
    `${post.body} ${post.author.name} ${post.tags.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="min-w-0 flex-1 space-y-4">
        <CreatePostInput
          userName={currentUser.name}
          avatarUrl={currentUser.avatarUrl}
          onClick={() => setIsComposerOpen(true)}
        />

        <label className="block"><span className="sr-only">Search community posts</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search community posts" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm" /></label>
        <FilterPills
          options={feedCategoryOptions}
          activeOption={activeCategory}
          onSelect={setActiveCategory}
        />

        <div className="flex flex-col gap-4">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          {filteredPosts.length === 0 && <p className="rounded-lg border border-dashed border-gray-200 bg-white p-6 text-center text-sm text-gray-500">No posts match this filter. Try another category or search.</p>}
        </div>
        <p className="text-xs text-gray-500">Community activity is a local preview and is not saved to a service.</p>
      </div>

      <CommunityRightRail
        events={upcomingEvents}
        topics={trendingTopics}
        connections={suggestedConnections}
        jobs={hiringNowJobs}
      />

      {isComposerOpen && (
        <PostComposerModal
          entryPoint="general"
          userName={currentUser.name}
          avatarUrl={currentUser.avatarUrl}
          onClose={() => setIsComposerOpen(false)}
        />
      )}
    </div>
  );
}
