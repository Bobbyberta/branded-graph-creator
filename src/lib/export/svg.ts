import { ChartConfig } from '@/types/config';
import { ChartData } from '@/types/data';

/**
 * SVG export functionality.
 * Exports chart as SVG with editable text (no rasterization).
 */

export interface SVGExportOptions {
  filename?: string;
}

/**
 * Exports chart as SVG.
 * Note: This is a simplified version. Full implementation would require
 * converting canvas rendering to SVG paths or using a canvas-to-SVG library.
 */
export function exportSVG(
  config: ChartConfig,
  data: ChartData | undefined,
  options: SVGExportOptions = {}
): void {
  const { filename = `chart-${Date.now()}.svg` } = options;

  // Create SVG element
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(config.layout.width));
  svg.setAttribute('height', String(config.layout.height));
  svg.setAttribute('viewBox', `0 0 ${config.layout.width} ${config.layout.height}`);
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  // Add background (transparent)
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('width', '100%');
  bg.setAttribute('height', '100%');
  bg.setAttribute('fill', config.brand.backgroundColor || 'transparent');
  svg.appendChild(bg);

  // Add title
  if (config.layout.title) {
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    title.setAttribute('x', String(config.layout.width / 2));
    title.setAttribute('y', '40');
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('font-family', config.brand.fontFamily);
    title.setAttribute('font-size', String(config.brand.titleSize));
    title.setAttribute('font-weight', String(config.brand.fontWeight));
    title.setAttribute('fill', config.brand.textColor);
    title.textContent = config.layout.title;
    svg.appendChild(title);
  }

  // Add subtitle
  if (config.layout.subtitle) {
    const subtitle = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    subtitle.setAttribute('x', String(config.layout.width / 2));
    subtitle.setAttribute('y', String(40 + (config.layout.title ? config.brand.titleSize + 10 : 0)));
    subtitle.setAttribute('text-anchor', 'middle');
    subtitle.setAttribute('font-family', config.brand.fontFamily);
    subtitle.setAttribute('font-size', String(config.brand.axisLabelSize));
    subtitle.setAttribute('font-weight', String(config.brand.fontWeight));
    subtitle.setAttribute('fill', config.brand.textColor);
    subtitle.textContent = config.layout.subtitle;
    svg.appendChild(subtitle);
  }

  // Calculate chart area
  const chartArea = {
    x: config.layout.marginLeft,
    y: config.layout.marginTop,
    width: config.layout.width - config.layout.marginLeft - config.layout.marginRight,
    height: config.layout.height - config.layout.marginTop - config.layout.marginBottom,
  };

  // Add axes
  const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  xAxis.setAttribute('x1', String(chartArea.x));
  xAxis.setAttribute('y1', String(chartArea.y + chartArea.height));
  xAxis.setAttribute('x2', String(chartArea.x + chartArea.width));
  xAxis.setAttribute('y2', String(chartArea.y + chartArea.height));
  xAxis.setAttribute('stroke', config.brand.axisColor);
  xAxis.setAttribute('stroke-width', '2');
  svg.appendChild(xAxis);

  const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  yAxis.setAttribute('x1', String(chartArea.x));
  yAxis.setAttribute('y1', String(chartArea.y));
  yAxis.setAttribute('x2', String(chartArea.x));
  yAxis.setAttribute('y2', String(chartArea.y + chartArea.height));
  yAxis.setAttribute('stroke', config.brand.axisColor);
  yAxis.setAttribute('stroke-width', '2');
  svg.appendChild(yAxis);

  // Add gridlines
  const gridLineCount = 5;
  for (let i = 0; i <= gridLineCount; i++) {
    const y = chartArea.y + (chartArea.height / gridLineCount) * i;
    const gridline = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    gridline.setAttribute('x1', String(chartArea.x));
    gridline.setAttribute('y1', String(y));
    gridline.setAttribute('x2', String(chartArea.x + chartArea.width));
    gridline.setAttribute('y2', String(y));
    gridline.setAttribute('stroke', config.brand.gridlineColor);
    gridline.setAttribute('stroke-width', '1');
    svg.appendChild(gridline);
  }

  // Add Y-axis labels
  if (config.axis.yMin !== null && config.axis.yMax !== null) {
    const yRange = config.axis.yMax - config.axis.yMin;
    for (let i = 0; i <= gridLineCount; i++) {
      const value = config.axis.yMax - (yRange / gridLineCount) * i;
      const y = chartArea.y + (chartArea.height / gridLineCount) * i;
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', String(chartArea.x - 10));
      label.setAttribute('y', String(y));
      label.setAttribute('text-anchor', 'end');
      label.setAttribute('dominant-baseline', 'middle');
      label.setAttribute('font-family', config.brand.fontFamily);
      label.setAttribute('font-size', String(config.brand.axisLabelSize));
      label.setAttribute('font-weight', String(config.brand.fontWeight));
      label.setAttribute('fill', config.brand.textColor);
      label.textContent = value.toFixed(0);
      svg.appendChild(label);
    }
  }

  // Add X-axis labels
  if (config.axis.xLabels.length > 0) {
    const xStep = chartArea.width / config.axis.xLabels.length;
    for (let i = 0; i < config.axis.xLabels.length; i++) {
      const x = chartArea.x + xStep * (i + 0.5);
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', String(x));
      label.setAttribute('y', String(chartArea.y + chartArea.height + 20));
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('dominant-baseline', 'top');
      label.setAttribute('font-family', config.brand.fontFamily);
      label.setAttribute('font-size', String(config.brand.axisLabelSize));
      label.setAttribute('font-weight', String(config.brand.fontWeight));
      label.setAttribute('fill', config.brand.textColor);
      label.textContent = config.axis.xLabels[i];
      svg.appendChild(label);
    }
  }

  // Add legend
  if (config.layout.legendPosition !== 'none' && config.series.length > 0) {
    const visibleSeries = config.series.filter(s => s.visible).sort((a, b) => a.order - b.order);
    visibleSeries.forEach((seriesItem, index) => {
      // Color indicator
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', String(20 + index * 150));
      rect.setAttribute('y', String(config.layout.marginTop - 40));
      rect.setAttribute('width', '16');
      rect.setAttribute('height', '16');
      rect.setAttribute('fill', seriesItem.color);
      svg.appendChild(rect);

      // Label
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', String(40 + index * 150));
      label.setAttribute('y', String(config.layout.marginTop - 32));
      label.setAttribute('font-family', config.brand.fontFamily);
      label.setAttribute('font-size', String(config.brand.legendSize));
      label.setAttribute('font-weight', String(config.brand.fontWeight));
      label.setAttribute('fill', config.brand.textColor);
      label.textContent = seriesItem.label;
      svg.appendChild(label);
    });
  }

  // Add footnote
  if (config.layout.footnote) {
    const footnote = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    footnote.setAttribute('x', String(config.layout.width / 2));
    footnote.setAttribute('y', String(config.layout.height - 20));
    footnote.setAttribute('text-anchor', 'middle');
    footnote.setAttribute('dominant-baseline', 'bottom');
    footnote.setAttribute('font-family', config.brand.fontFamily);
    footnote.setAttribute('font-size', String(config.brand.axisLabelSize * 0.9));
    footnote.setAttribute('font-weight', String(config.brand.fontWeight));
    footnote.setAttribute('fill', config.brand.textColor);
    footnote.textContent = config.layout.footnote;
    svg.appendChild(footnote);
  }

  // Note: Chart-specific rendering (lines, bars) would need to be added here
  // For a full implementation, you'd convert canvas paths to SVG paths
  // or use a library that can convert canvas to SVG

  // Convert to string and download
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svg);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
