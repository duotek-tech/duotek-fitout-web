/**
 * How much of the website is shown. For now it ends in the last room of the walk. Build it with
 * NEXT_PUBLIC_PARTS=all to get everything: the services and their pages, Process, About, Questions,
 * Enquiry, the menu and the footer.
 */
export const isComplete = process.env.NEXT_PUBLIC_PARTS === "all";
