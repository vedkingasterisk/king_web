import { blogArchive } from "../data/blogArchive";
import { archiveSlice } from "../data/articleIndex";
import BlogListing from "./BlogListing";

// Static exports and the offline Sora index still need the legacy catalog.
export default function BlogPage({ page = 1 }: { page?: number }) {
  return <BlogListing page={page} local={archiveSlice} available={blogArchive.length} />;
}
