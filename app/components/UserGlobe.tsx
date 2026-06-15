"use client";

import createGlobe, { type COBEOptions } from "cobe";
import { useEffect, useRef } from "react";
import type { Coordinates } from "../../lib/locations";

type UserGlobeProps = {
  userLocation: Coordinates | null;
  edgeLocation: Coordinates | null;
  locationLabel: string;
  edgeLabel?: string;
};

const BUNNY_ORANGE: COBEOptions["markerColor"] = [0.99, 0.55, 0.2];
const BUNNY_NAVY: COBEOptions["markerColor"] = [0.13, 0.24, 0.42];

function locationToAngles([lat, lon]: Coordinates): [number, number] {
  return [
    Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2),
    (lat * Math.PI) / 180,
  ];
}

export default function UserGlobe({
  userLocation,
  edgeLocation,
  locationLabel,
  edgeLabel,
}: UserGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let phi = 0;
    let theta = 0.25;
    const size = 480;

    const focusLocation = userLocation ?? edgeLocation;
    const [targetPhi, targetTheta] = focusLocation
      ? locationToAngles(focusLocation)
      : [phi, theta];

    const markers: COBEOptions["markers"] = [];
    const arcs: COBEOptions["arcs"] = [];

    if (userLocation) {
      markers.push({
        location: userLocation,
        size: 0.08,
        color: BUNNY_ORANGE,
      });
    }

    if (edgeLocation) {
      markers.push({
        location: edgeLocation,
        size: 0.05,
        color: BUNNY_NAVY,
      });

      if (userLocation) {
        arcs.push({
          from: userLocation,
          to: edgeLocation,
        });
      }
    }

    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: size * 2,
      height: size * 2,
      phi,
      theta,
      dark: 0,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: [0.92, 0.96, 1],
      markerColor: BUNNY_ORANGE,
      glowColor: [0.88, 0.94, 1],
      markers,
      arcs,
      arcColor: [0.13, 0.24, 0.42],
      arcWidth: 0.4,
      arcHeight: 0.25,
    });

    let frame: number;
    const animate = () => {
      const distPhi = targetPhi - phi;
      const distTheta = targetTheta - theta;

      if (Math.abs(distPhi) < 0.002 && Math.abs(distTheta) < 0.002) {
        globe.update({ phi: targetPhi, theta: targetTheta, markers, arcs });
        return;
      }

      phi += distPhi * 0.06;
      theta += distTheta * 0.06;
      globe.update({ phi, theta, markers, arcs });
      frame = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      globe.destroy();
    };
  }, [userLocation, edgeLocation]);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-full max-w-[480px] aspect-square">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ width: "100%", height: "100%", contain: "layout paint size" }}
        />
      </div>
      <div className="mt-4 space-y-2 text-center">
        {userLocation ? (
          <p className="text-sm font-medium text-bunny-navy">
            <span className="inline-block w-2 h-2 rounded-full bg-bunny-orange mr-2 align-middle" />
            You · {locationLabel}
          </p>
        ) : (
          <p className="text-sm text-bunny-navy/50">Location unavailable</p>
        )}
        {edgeLocation && edgeLabel && (
          <p className="text-sm text-bunny-navy/70">
            <span className="inline-block w-2 h-2 rounded-full bg-bunny-navy mr-2 align-middle" />
            Edge POP · {edgeLabel}
          </p>
        )}
      </div>
    </div>
  );
}
