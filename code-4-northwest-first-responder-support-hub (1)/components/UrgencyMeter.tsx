
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { UrgencyLevel } from '../types';

interface UrgencyMeterProps {
  score: number;
  maxScore: number;
  urgency: UrgencyLevel;
}

const UrgencyMeter: React.FC<UrgencyMeterProps> = ({ score, maxScore, urgency }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 300;
    const height = 180;
    const margin = 20;
    const radius = Math.min(width, height * 2) / 2 - margin;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height - margin})`);

    const arcScale = d3.scaleLinear()
      .domain([0, maxScore])
      .range([-Math.PI / 2, Math.PI / 2]);

    const colorScale = d3.scaleThreshold<number, string>()
      .domain([maxScore * 0.2, maxScore * 0.5, maxScore * 0.8])
      .range(['#10b981', '#f59e0b', '#f97316', '#ef4444']); // Green, Amber, Orange, Red

    // Background arc
    const backgroundArc = d3.arc<any>()
      .innerRadius(radius - 20)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    g.append('path')
      .attr('d', backgroundArc as any)
      .attr('fill', '#e2e8f0');

    // Value arc
    const valueArc = d3.arc<any>()
      .innerRadius(radius - 20)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(arcScale(score));

    g.append('path')
      .attr('d', valueArc as any)
      .attr('fill', colorScale(score))
      .style('transition', 'all 0.5s ease');

    // Labels
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('y', -radius / 3)
      .attr('class', 'text-2xl font-bold fill-gray-800')
      .text(urgency);

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 0)
      .attr('class', 'text-sm fill-gray-500')
      .text(`Level of Concern`);

  }, [score, maxScore, urgency]);

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
      <svg ref={svgRef} width="300" height="180"></svg>
      <div className="mt-2 text-center">
        <p className="text-sm text-gray-500">Based on your current responses</p>
      </div>
    </div>
  );
};

export default UrgencyMeter;
