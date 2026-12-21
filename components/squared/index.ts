// Squared: the identity system, in one place. Wrap a page in <SquaredRoot>, then use the parts.
// CSS comes with SquaredRoot (tokens.css + squared.css, scoped to .sq).

// foundation
export { SquaredRoot, type SquaredRootProps } from "./SquaredRoot";
export { printFont, pixelFont, fontVariables } from "./fonts";
export { INK, ROLES, TYPE, SPACE, SHEET, RADIUS, SHADOW, MOTION, PAIRS, TUCK_INK, TUCK_NIGHT, contrast, type InkName, type Role } from "./tokens";

// the mark
export { Mark, PixelMark, CutMark, StampMark, PathMark, MarkDefs, COLOURWAYS, type MarkProps, type PixelMarkProps, type CutMarkProps, type StampMarkProps, type Colourway, type StampInk } from "./Mark";
export { HOOD, HOOD_BLINK, CURL, HOLLOW, MARK_INK, MARK_HEX, cellsOf, trace, pixelText, type Grid, type Px } from "./grid";

// Tuck
export { default as Tuck, type TuckProps } from "./tuck/Tuck";
export { default as Sprite, type SpriteProps, type Step, fpsOf, framesOf } from "./tuck/Sprite";
export { tuck, useTuck, tellTuck, logTuck, onTuckLog, useTuckLog, useTuckPosition, subscribeTuckPosition, getTuckPosition, TUCK_CMD, TUCK_LOG, type TuckControls, type TuckCommand, type TuckAct, type TuckPosition } from "./tuck/control";
export { TUCK_STATES, tuckState, GROUND, BOX, SIGN, TORN, type TuckState } from "./tuck/states";
export { ANIM, VIEWS, EXPR, PAL, SHEET as TUCK_SHEET, renderCells, type Cell, type Frame } from "./tuck/sprites";
export { AXIS, STICKER, cells as drawCells, edge as stickerEdge, tuck as drawTuck, frameAt, reduced, type Paint } from "./tuck/draw";

// numbers and the timeline
export { PunchNumber, PixelNumber, type PunchNumberProps, type PixelNumberProps } from "./PunchNumber";
export { default as Timeline, type TimelineProps } from "./Timeline";
export { spans, chapters, monthNow, yearOf, fmtMonth, fmtDuration, type Span, type Chapter } from "./timeline-data";

// paper and parts
export { Paper, type PaperProps, type Stock, type Height } from "./Paper";
export { Tape, type TapeProps } from "./Tape";
export { Sticker, type StickerProps } from "./Sticker";
export { Tabs, type TabsProps, type Tab } from "./Tabs";
export { Button, TextLink, type ButtonProps } from "./Button";
export { Field, type FieldProps } from "./Field";
export { Toast, useToast, type ToastProps } from "./Toast";
export { Tooltip } from "./Tooltip";
export { ProjectCard, type ProjectCardProps } from "./ProjectCard";
