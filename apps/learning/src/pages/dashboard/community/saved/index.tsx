import { useState } from "react";
import { CreatePostInput } from "../../../../components/dashboard/community/feed/CreatePostInput";
import { FilterPills } from "../../../../components/dashboard/community/filter-pills/FilterPills";
import { PostCard } from "../../../../components/dashboard/community/post-card/PostCard";
import { CommunityRightRail } from "../../../../components/dashboard/community/right-rail/CommunityRightRail";
import { PostComposerModal } from "../../../../components/dashboard/community/post-composer/PostComposerModal";
import { savedCategoryOptions } from "./data/mockSavedData";
import { useCommunityState } from "../communityState";
import {
  upcomingEvents,
  trendingTopics,
  suggestedConnections,
  hiringNowJobs,
} from "../feed/data/mockFeedData";

const currentUser = { name: "Adeyemi Aduke", avatarUrl: undefined };

export function CommunitySavedPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const { posts, savedIds } = useCommunityState();
  const filteredPosts = posts.filter((post) => savedIds.includes(post.id) && (activeCategory === "All" || post.categories?.includes(activeCategory)));

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="min-w-0 flex-1 space-y-4">
        <CreatePostInput
          userName={currentUser.name}
          avatarUrl={currentUser.avatarUrl}
          onClick={() => setIsComposerOpen(true)}
        />

        <FilterPills
          options={savedCategoryOptions}
          activeOption={activeCategory}
          onSelect={setActiveCategory}
        />

        <div className="flex flex-col gap-4">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          {filteredPosts.length === 0 && <p className="rounded-lg border border-dashed border-gray-200 bg-white p-6 text-center text-sm text-gray-500">No saved posts in this category.</p>}
        </div>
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
