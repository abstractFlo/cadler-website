/**
 * Runs before the page paints (first thing in <body>, views/site-layout.tsx): marks
 * browsers that can draw the stage of the home page, so that it has its height
 * and its texts their places from the first paint. All others get its scenes as
 * pictures, and so does everyone without JavaScript. See components/stage.
 */
export const liveScript = `if("WebGL2RenderingContext"in window&&"DecompressionStream"in window)document.documentElement.dataset.live=""`;
