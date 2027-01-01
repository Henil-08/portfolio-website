/** The metal measures itself by one word. A page without one puts this off screen. `shapes` are the
 *  characters from shapes.ts the page uses. */
export const Spare = ({ shapes }: { shapes?: string }) => <div id="spare" data-metal="o" data-chars={shapes} style={{ position: "fixed", left: -900, top: 0, width: 300, height: 190 }} />;
