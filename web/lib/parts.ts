/**
 * How much of the website is shown. Normally everything. Build it with NEXT_PUBLIC_PARTS=tour for the
 * short version that ends in the last room of the walk, without services, enquiry, menu and footer.
 */
export const isComplete = process.env.NEXT_PUBLIC_PARTS !== "tour";
