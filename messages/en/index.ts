import type { Messages } from "@/messages";
import common from "./common.json";
import home from "./home.json";
import examples from "./examples.json";
import firstSteps from "./firstSteps.json";
import printing from "./printing.json";
import ai from "./ai.json";
import openscad from "./openscad.json";
import changelog from "./changelog.json";
import stage from "./stage.json";
import measurements from "./measurements.json";
import comparison from "./comparison.json";
import legalNotice from "./legalNotice.json";
import privacy from "./privacy.json";
import notFound from "./notFound.json";
import meta from "./meta.json";
import socialCard from "./socialCard.json";

/** A text that the German ones have and these lack is a type error. `pnpm check:messages` also finds extra ones and lost tags. */
const messages: Messages = {
  common,
  home,
  examples,
  firstSteps,
  printing,
  ai,
  openscad,
  changelog,
  stage,
  measurements,
  comparison,
  legalNotice,
  privacy,
  notFound,
  meta,
  socialCard,
};

export default messages;
