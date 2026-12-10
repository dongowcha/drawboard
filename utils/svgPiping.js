import { useMemo } from 'react';
import { FIXED_BOARD_COLOR, MONTH_NAMES, SIZES, WEEKDAY_LABELS, WHITE_HEX } from '../constants/cakeOptions';
import { escapeXml, getDaysInMonth, getFirstDayOfMonth, getPaleBaseColor, shadeHex, tintWithWhite } from './colorAndFormat';

// Move heartPoint, buildHeartPath, sampleCirclePath, sampleHeartPath, sampleSideArc, buildBurnPath,
// renderStarRosette, renderVerticalE08Drop, renderShellUnits, renderRopeUnits, renderDropUnits,
// renderSwagBorder, renderRuffleUnits, renderClosedStar28Units, renderClosedStarE08Units,
// renderTinyNozzle3Border, renderStyledBorder, renderBow, renderFlower, renderCalendarSvg,
// renderMultilineSvgText, buildTopViewInnerSvg, and buildSideViewInnerSvg directly from the original file here,
// exporting buildTopViewInnerSvg, buildSideViewInnerSvg, and BorderStyleThumbnail.

export { buildTopViewInnerSvg, buildSideViewInnerSvg };

export function BorderStyleThumbnail({ style, color }) {
  const inner = useMemo(() => {
    const fill = color || '#F7C8D6';
    if (style === 'shell') return renderShellUnits(sampleSideArc(14, 86, 19, 0, 5), 11, fill);
    if (style === 'rope') return renderRopeUnits(sampleSideArc(12, 88, 17, 0, 7), 10.5, fill);
    if (style === 'drop') return renderDropUnits(sampleSideArc(14, 86, 20, 0, 6), 10.5, fill);
    if (style === 'swag') return renderSwagBorder(sampleSideArc(10, 90, 10, 0, 4), 18, -1, false, fill, 0.9);
    if (style === 'closed28') return renderClosedStar28Units(sampleSideArc(14, 86, 17, 0, 5), 11.2, fill);
    if (style === 'closedE08') return renderClosedStarE08Units(sampleSideArc(15, 85, 19, 0, 4), 12.2, fill);
    if (style === 'tiny3') return renderTinyNozzle3Border(sampleSideArc(10, 90, 9, 0, 4), 17, -1, false, fill, 0.95);
    return renderRuffleUnits(sampleSideArc(12, 88, 19, 0, 8), 10.5, fill);
  }, [style, color]);

  return (
    <svg
      viewBox="0 0 100 32"
      aria-hidden="true"
      className="w-full h-7 rounded-lg bg-cream/75 border border-sand/70 overflow-hidden mb-1"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
