import React from 'react';
import {ExerciseVisualKey, SideLabel} from '../types/fitness';

interface ExerciseVisualProps {
  visualKey: ExerciseVisualKey;
  isPlaying?: boolean;
  side?: SideLabel;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const INK = '#26342A';
const SAGE = '#4E6F57';
const SAGE_SOFT = '#A9C0A6';
const PROP = '#CBD8C7';
const MAT = '#DCE6D8';
const ARROW = '#5B8064';

/**
 * Clean, animated, 100% offline vector movement illustrations demonstrating
 * accurate home-workout form for every exercise in the weekly schedule.
 */
export const ExerciseVisual: React.FC<ExerciseVisualProps> = ({
  visualKey,
  isPlaying = true,
  side = 'single',
  size = 'lg',
  className = '',
}) => {
  const flipped = side === 'right';
  const dimClass =
    size === 'sm'
      ? 'w-16 h-16'
      : size === 'md'
        ? 'w-40 h-32'
        : 'w-full max-w-[290px] aspect-[4/3]';

  return (
    <div
      className={`relative flex items-center justify-center rounded-2xl bg-[#F0F5EE] overflow-hidden select-none ${dimClass} ${isPlaying ? '' : 'anim-paused'} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 240 180"
        className="w-full h-full"
        style={flipped ? {transform: 'scaleX(-1)'} : undefined}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle floor line & calming studio circle */}
        <circle cx="120" cy="92" r="68" fill="#E6EFE3" />
        <line
          x1="28"
          y1="154"
          x2="212"
          y2="154"
          stroke="#C8D6C3"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {renderFigure(visualKey, side)}
      </svg>
    </div>
  );
};

function renderFigure(key: ExerciseVisualKey, side: SideLabel) {
  switch (key) {
    case 'chair_squats':
      return (
        <g>
          {/* Sturdy chair */}
          <rect x="46" y="106" width="44" height="6" rx="3" fill={PROP} />
          <line x1="50" y1="70" x2="50" y2="154" stroke={PROP} strokeWidth="6" strokeLinecap="round" />
          <line x1="86" y1="110" x2="86" y2="154" stroke={PROP} strokeWidth="5" strokeLinecap="round" />
          {/* Static feet on floor */}
          <line x1="126" y1="152" x2="142" y2="152" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          {/* Moving squat body */}
          <g
            className="ex-anim"
            style={{animation: 'ex-squat-body 3s ease-in-out infinite'}}
          >
            {/* Head */}
            <circle cx="128" cy="36" r="12" fill={INK} />
            {/* Torso leaning subtly */}
            <line x1="124" y1="50" x2="112" y2="96" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            {/* Forward arms for balance */}
            <line x1="122" y1="60" x2="162" y2="70" stroke={SAGE} strokeWidth="7" strokeLinecap="round" />
            {/* Thigh & shin visual */}
            <line x1="112" y1="96" x2="136" y2="122" stroke={SAGE} strokeWidth="9" strokeLinecap="round" />
            <line x1="136" y1="122" x2="128" y2="151" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          </g>
          {/* Subtle vertical arrow cue */}
          <path d="M188 78V108M182 102L188 108L194 102" stroke={ARROW} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'side_leg_raises':
      return (
        <g>
          {/* Support chair on left */}
          <line x1="68" y1="88" x2="68" y2="154" stroke={PROP} strokeWidth="6" strokeLinecap="round" />
          <rect x="44" y="108" width="24" height="5" rx="2" fill={PROP} />
          <line x1="48" y1="110" x2="48" y2="154" stroke={PROP} strokeWidth="4.5" strokeLinecap="round" />
          {/* Head & torso */}
          <circle cx="118" cy="36" r="12" fill={INK} />
          <line x1="118" y1="50" x2="118" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          {/* Left hand holding chair */}
          <line x1="112" y1="60" x2="70" y2="88" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          {/* Right hand on hip */}
          <path d="M124 60L140 78L124 94" stroke={INK} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Supporting leg */}
          <line x1="112" y1="98" x2="112" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Working leg swinging out to side */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '124px 98px',
              animation: 'ex-leg-side 2.8s ease-in-out infinite',
            }}
          >
            <line x1="124" y1="98" x2="124" y2="151" stroke={SAGE} strokeWidth="8.5" strokeLinecap="round" />
            <line x1="124" y1="151" x2="134" y2="151" stroke={SAGE} strokeWidth="6" strokeLinecap="round" />
          </g>
          {/* Motion arc */}
          <path d="M138 144Q158 134 166 112" stroke={ARROW} strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
          <path d="M161 116L166 111L171 117" stroke={ARROW} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'glute_kickbacks':
      return (
        <g>
          {/* Support chair in front */}
          <line x1="156" y1="84" x2="156" y2="154" stroke={PROP} strokeWidth="6" strokeLinecap="round" />
          <rect x="156" y="108" width="28" height="5" rx="2" fill={PROP} />
          <line x1="180" y1="110" x2="180" y2="154" stroke={PROP} strokeWidth="4.5" strokeLinecap="round" />
          {/* Head & torso */}
          <circle cx="116" cy="36" r="12" fill={INK} />
          <line x1="114" y1="50" x2="110" y2="96" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          {/* Arms resting on chair */}
          <line x1="116" y1="60" x2="156" y2="84" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          {/* Standing leg */}
          <line x1="110" y1="96" x2="114" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Working leg kicking straight back */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '108px 96px',
              animation: 'ex-leg-kick 2.8s ease-in-out infinite',
            }}
          >
            <line x1="108" y1="96" x2="108" y2="151" stroke={SAGE} strokeWidth="8.5" strokeLinecap="round" />
          </g>
          {/* Arc cue */}
          <path d="M90 144Q68 134 62 114" stroke={ARROW} strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
          <path d="M58 119L62 113L68 118" stroke={ARROW} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'calf_raises':
      return (
        <g>
          {/* Support mat */}
          <rect x="78" y="150" width="84" height="6" rx="3" fill={MAT} />
          <g
            className="ex-anim"
            style={{animation: 'ex-calf-lift 2.6s ease-in-out infinite'}}
          >
            <circle cx="120" cy="34" r="12" fill={INK} />
            <line x1="120" y1="48" x2="120" y2="96" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            <line x1="114" y1="58" x2="100" y2="92" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="126" y1="58" x2="140" y2="92" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="112" y1="96" x2="112" y2="148" stroke={INK} strokeWidth="8" strokeLinecap="round" />
            <line x1="128" y1="96" x2="128" y2="148" stroke={SAGE} strokeWidth="8" strokeLinecap="round" />
          </g>
          {/* Upward arrows */}
          <path d="M168 136V102M162 108L168 102L174 108" stroke={ARROW} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M72 136V102M66 108L72 102L78 108" stroke={ARROW} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'indoor_walking':
      return (
        <g
          className="ex-anim"
          style={{animation: 'ex-walk-bob 1.2s ease-in-out infinite'}}
        >
          <circle cx="122" cy="36" r="12" fill={INK} />
          <line x1="120" y1="50" x2="118" y2="96" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          {/* Back arm */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '120px 58px',
              animation: 'ex-walk-arm-b 1.2s ease-in-out infinite',
            }}
          >
            <line x1="120" y1="58" x2="120" y2="94" stroke={SAGE_SOFT} strokeWidth="6.5" strokeLinecap="round" />
          </g>
          {/* Back leg */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '118px 96px',
              animation: 'ex-walk-leg-b 1.2s ease-in-out infinite',
            }}
          >
            <line x1="118" y1="96" x2="118" y2="151" stroke={SAGE_SOFT} strokeWidth="8" strokeLinecap="round" />
          </g>
          {/* Front leg */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '118px 96px',
              animation: 'ex-walk-leg-a 1.2s ease-in-out infinite',
            }}
          >
            <line x1="118" y1="96" x2="118" y2="151" stroke={SAGE} strokeWidth="8.5" strokeLinecap="round" />
          </g>
          {/* Front arm */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '120px 58px',
              animation: 'ex-walk-arm-a 1.2s ease-in-out infinite',
            }}
          >
            <line x1="120" y1="58" x2="120" y2="94" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          </g>
          {/* Gentle forward direction */}
          <path d="M168 92H194M188 86L194 92L188 98" stroke={ARROW} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'wall_pushups':
      return (
        <g>
          {/* Wall */}
          <rect x="172" y="24" width="12" height="130" rx="4" fill={PROP} />
          {/* Pivot body around feet */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '92px 152px',
              animation: 'ex-wall-pushup 2.8s ease-in-out infinite',
            }}
          >
            <circle cx="122" cy="40" r="12" fill={INK} />
            <line x1="118" y1="54" x2="92" y2="150" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            <line x1="116" y1="64" x2="158" y2="66" stroke={SAGE} strokeWidth="7.5" strokeLinecap="round" />
          </g>
          <path d="M142 36H164M158 31L164 36L158 41" stroke={ARROW} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'arm_circles': {
      const isBack = side === 'backward';
      return (
        <g>
          <circle cx="120" cy="36" r="12" fill={INK} />
          <line x1="120" y1="50" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="98" x2="108" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="128" y1="98" x2="132" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Extended arms */}
          <line x1="60" y1="64" x2="180" y2="64" stroke={SAGE} strokeWidth="7.5" strokeLinecap="round" />
          {/* Circular motion orbits at wrists */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '60px 64px',
              animation: `${isBack ? 'ex-arm-circle-bwd' : 'ex-arm-circle-fwd'} 2s linear infinite`,
            }}
          >
            <circle cx="60" cy="64" r="18" stroke={ARROW} strokeWidth="2.5" strokeDasharray="5 4" />
            <circle cx="60" cy="46" r="4.5" fill={SAGE} />
          </g>
          <g
            className="ex-anim"
            style={{
              transformOrigin: '180px 64px',
              animation: `${isBack ? 'ex-arm-circle-bwd' : 'ex-arm-circle-fwd'} 2s linear infinite`,
            }}
          >
            <circle cx="180" cy="64" r="18" stroke={ARROW} strokeWidth="2.5" strokeDasharray="5 4" />
            <circle cx="180" cy="46" r="4.5" fill={SAGE} />
          </g>
        </g>
      );
    }

    case 'wall_angels':
      return (
        <g>
          {/* Wall silhouette backdrop */}
          <rect x="64" y="22" width="112" height="132" rx="12" fill="#E3ECE0" />
          <circle cx="120" cy="40" r="12" fill={INK} />
          <line x1="120" y1="54" x2="120" y2="100" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="100" x2="106" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="128" y1="100" x2="134" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Goalpost arms gliding up/down */}
          <g
            className="ex-anim"
            style={{animation: 'ex-wall-angel-arms 3s ease-in-out infinite'}}
          >
            <path d="M120 66H84V44" stroke={SAGE} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M120 66H156V44" stroke={SAGE} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path d="M52 84V52M47 58L52 52L57 58" stroke={ARROW} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'shoulder_blade_squeezes':
      return (
        <g>
          {/* Back view shoulders & spine */}
          <circle cx="120" cy="36" r="12" fill={INK} />
          <line x1="120" y1="50" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="98" x2="110" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="128" y1="98" x2="130" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <g
            className="ex-anim"
            style={{
              transformOrigin: '120px 68px',
              animation: 'ex-squeeze 2.8s ease-in-out infinite',
            }}
          >
            <path d="M116 58L88 68L92 98" stroke={SAGE} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M124 58L152 68L148 98" stroke={SAGE} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Shoulder blade pads drawing inward */}
            <rect x="99" y="60" width="12" height="22" rx="6" fill={SAGE_SOFT} />
            <rect x="129" y="60" width="12" height="22" rx="6" fill={SAGE_SOFT} />
          </g>
          <path d="M62 72H80M74 67L80 72L74 77" stroke={ARROW} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M178 72H160M166 67L160 72L166 77" stroke={ARROW} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'standing_punches':
      return (
        <g>
          <circle cx="108" cy="36" r="12" fill={INK} />
          <line x1="106" y1="50" x2="104" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="104" y1="98" x2="86" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="104" y1="98" x2="128" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Left punch */}
          <g
            className="ex-anim"
            style={{animation: 'ex-punch-l 1.2s ease-in-out infinite'}}
          >
            <line x1="108" y1="62" x2="140" y2="62" stroke={SAGE} strokeWidth="8" strokeLinecap="round" />
            <circle cx="144" cy="62" r="6" fill={SAGE} />
          </g>
          {/* Right punch */}
          <g
            className="ex-anim"
            style={{animation: 'ex-punch-r 1.2s ease-in-out infinite'}}
          >
            <line x1="108" y1="74" x2="136" y2="74" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
            <circle cx="140" cy="74" r="5.5" fill={INK} />
          </g>
        </g>
      );

    case 'hamstring_stretch':
      return (
        <g>
          <g
            className="ex-anim"
            style={{
              transformOrigin: '108px 98px',
              animation: 'ex-hamstring-lean 3.4s ease-in-out infinite',
            }}
          >
            <circle cx="118" cy="38" r="12" fill={INK} />
            <line x1="114" y1="52" x2="108" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            <line x1="114" y1="66" x2="142" y2="104" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          </g>
          {/* Supporting back leg */}
          <line x1="106" y1="98" x2="94" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Extended front hamstring stretch leg */}
          <line x1="112" y1="98" x2="154" y2="150" stroke={SAGE} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="154" y1="150" x2="162" y2="140" stroke={SAGE} strokeWidth="6" strokeLinecap="round" />
        </g>
      );

    case 'side_stretch':
      return (
        <g>
          <line x1="112" y1="98" x2="106" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="128" y1="98" x2="134" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <g
            className="ex-anim"
            style={{
              transformOrigin: '120px 98px',
              animation: 'ex-side-bend 3.2s ease-in-out infinite',
            }}
          >
            <circle cx="120" cy="36" r="12" fill={INK} />
            <line x1="120" y1="50" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            {/* Overhead sweeping arm */}
            <path d="M114 58C96 42 110 20 132 22" stroke={SAGE} strokeWidth="7.5" strokeLinecap="round" />
            {/* Relaxed hand */}
            <line x1="128" y1="60" x2="136" y2="92" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'quad_stretch':
      return (
        <g>
          {/* Chair support */}
          <line x1="156" y1="86" x2="156" y2="154" stroke={PROP} strokeWidth="6" strokeLinecap="round" />
          <rect x="156" y="108" width="24" height="5" rx="2" fill={PROP} />
          <line x1="176" y1="110" x2="176" y2="154" stroke={PROP} strokeWidth="4.5" strokeLinecap="round" />
          {/* Tall torso & head */}
          <circle cx="116" cy="36" r="12" fill={INK} />
          <line x1="116" y1="50" x2="116" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          {/* Hand on chair */}
          <line x1="120" y1="60" x2="156" y2="86" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          {/* Standing leg */}
          <line x1="116" y1="98" x2="118" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Bent quad leg held gently */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '112px 98px',
              animation: 'ex-quad-pull 3.4s ease-in-out infinite',
            }}
          >
            <line x1="112" y1="98" x2="110" y2="134" stroke={SAGE} strokeWidth="8.5" strokeLinecap="round" />
            <line x1="110" y1="134" x2="86" y2="108" stroke={SAGE} strokeWidth="8" strokeLinecap="round" />
            <line x1="112" y1="62" x2="86" y2="108" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'shoulder_stretch':
      return (
        <g>
          <circle cx="120" cy="36" r="12" fill={INK} />
          <line x1="120" y1="50" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="98" x2="108" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="128" y1="98" x2="132" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <g
            className="ex-anim"
            style={{animation: 'ex-gentle-sway 3.2s ease-in-out infinite'}}
          >
            {/* Working arm across chest */}
            <line x1="100" y1="64" x2="152" y2="68" stroke={SAGE} strokeWidth="8" strokeLinecap="round" />
            {/* Supporting forearm cradling */}
            <path d="M138 66L134 86L120 76" stroke={INK} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'knee_raises':
      return (
        <g>
          <circle cx="116" cy="36" r="12" fill={INK} />
          <line x1="116" y1="50" x2="116" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="60" x2="96" y2="88" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          <line x1="122" y1="60" x2="138" y2="88" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          {/* Standing leg */}
          <line x1="114" y1="98" x2="114" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Raising knee */}
          <g
            className="ex-anim"
            style={{
              transformOrigin: '122px 98px',
              animation: 'ex-knee-raise 2.4s ease-in-out infinite',
            }}
          >
            <line x1="122" y1="98" x2="122" y2="134" stroke={SAGE} strokeWidth="8.5" strokeLinecap="round" />
            <line x1="122" y1="134" x2="122" y2="154" stroke={SAGE} strokeWidth="7.5" strokeLinecap="round" />
          </g>
          <path d="M158 134V96M153 102L158 96L163 102" stroke={ARROW} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'standing_marches':
      return (
        <g>
          <circle cx="120" cy="36" r="12" fill={INK} />
          <line x1="120" y1="50" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="60" x2="96" y2="88" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          <line x1="128" y1="60" x2="144" y2="88" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          <g
            className="ex-anim"
            style={{
              transformOrigin: '112px 98px',
              animation: 'ex-march-l 1.5s ease-in-out infinite',
            }}
          >
            <line x1="112" y1="98" x2="112" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          </g>
          <g
            className="ex-anim"
            style={{
              transformOrigin: '128px 98px',
              animation: 'ex-march-r 1.5s ease-in-out infinite',
            }}
          >
            <line x1="128" y1="98" x2="128" y2="152" stroke={SAGE} strokeWidth="8.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'side_bends':
      return (
        <g>
          <line x1="110" y1="98" x2="100" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="130" y1="98" x2="140" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <g
            className="ex-anim"
            style={{
              transformOrigin: '120px 98px',
              animation: 'ex-side-bend 2.8s ease-in-out infinite',
            }}
          >
            <circle cx="120" cy="36" r="12" fill={INK} />
            <line x1="120" y1="50" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            <line x1="110" y1="60" x2="100" y2="94" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="130" y1="60" x2="142" y2="104" stroke={SAGE} strokeWidth="7" strokeLinecap="round" />
          </g>
          <path d="M158 58Q174 72 172 94" stroke={ARROW} strokeWidth="2.2" strokeDasharray="4 4" strokeLinecap="round" />
        </g>
      );

    case 'abdominal_bracing':
      return (
        <g>
          {/* Breathing halo around core */}
          <circle
            cx="120"
            cy="86"
            r="26"
            fill={SAGE_SOFT}
            className="ex-anim"
            style={{
              transformOrigin: '120px 86px',
              animation: 'ex-breath-ring 4.5s ease-in-out infinite',
            }}
          />
          <circle cx="120" cy="36" r="12" fill={INK} />
          <line x1="120" y1="50" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="98" x2="108" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="128" y1="98" x2="132" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          {/* Hands gently resting on abdomen */}
          <path d="M108 60L98 80L116 86" stroke={SAGE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M132 60L142 80L124 86" stroke={SAGE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'mountain_pose':
      return (
        <g>
          <circle
            cx="120"
            cy="92"
            r="56"
            stroke={SAGE_SOFT}
            strokeWidth="2"
            strokeDasharray="4 6"
            className="ex-anim"
            style={{
              transformOrigin: '120px 92px',
              animation: 'ex-breath-ring 5s ease-in-out infinite',
            }}
          />
          <rect x="82" y="150" width="76" height="6" rx="3" fill={MAT} />
          <circle cx="120" cy="34" r="12" fill={INK} />
          <line x1="120" y1="48" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          {/* Palms softly open beside thighs */}
          <line x1="110" y1="58" x2="96" y2="96" stroke={SAGE} strokeWidth="6.5" strokeLinecap="round" />
          <line x1="130" y1="58" x2="144" y2="96" stroke={SAGE} strokeWidth="6.5" strokeLinecap="round" />
          <line x1="112" y1="98" x2="110" y2="150" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="128" y1="98" x2="130" y2="150" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
        </g>
      );

    case 'tree_pose':
      return (
        <g>
          {/* Wall / chair support */}
          <line x1="72" y1="84" x2="72" y2="154" stroke={PROP} strokeWidth="6" strokeLinecap="round" />
          <rect x="46" y="108" width="26" height="5" rx="2" fill={PROP} />
          <line x1="50" y1="110" x2="50" y2="154" stroke={PROP} strokeWidth="4.5" strokeLinecap="round" />
          <g
            className="ex-anim"
            style={{animation: 'ex-gentle-sway 4s ease-in-out infinite'}}
          >
            <circle cx="120" cy="34" r="12" fill={INK} />
            <line x1="120" y1="48" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            {/* Support arm */}
            <line x1="114" y1="58" x2="72" y2="86" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
            {/* Calm opposite hand at heart */}
            <path d="M128 58L142 74L124 72" stroke={SAGE} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Standing leg */}
            <line x1="116" y1="98" x2="116" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
            {/* Supported bent tree leg resting below knee */}
            <path d="M124 98L150 116L120 132" stroke={SAGE} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'shoulder_mobility':
      return (
        <g>
          <circle cx="120" cy="36" r="12" fill={INK} />
          <line x1="120" y1="50" x2="120" y2="98" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="98" x2="108" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="128" y1="98" x2="132" y2="152" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <line x1="94" y1="62" x2="90" y2="98" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          <line x1="146" y1="62" x2="150" y2="98" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          <g
            className="ex-anim"
            style={{
              transformOrigin: '94px 62px',
              animation: 'ex-shoulder-shrug 3.2s linear infinite',
            }}
          >
            <circle cx="94" cy="62" r="16" stroke={ARROW} strokeWidth="2.4" strokeDasharray="4 4" />
            <circle cx="94" cy="46" r="4" fill={SAGE} />
          </g>
          <g
            className="ex-anim"
            style={{
              transformOrigin: '146px 62px',
              animation: 'ex-shoulder-shrug 3.2s linear infinite reverse',
            }}
          >
            <circle cx="146" cy="62" r="16" stroke={ARROW} strokeWidth="2.4" strokeDasharray="4 4" />
            <circle cx="146" cy="46" r="4" fill={SAGE} />
          </g>
        </g>
      );

    case 'rest_day':
    default:
      return (
        <g>
          <circle
            cx="120"
            cy="92"
            r="44"
            fill={MAT}
            className="ex-anim"
            style={{
              transformOrigin: '120px 92px',
              animation: 'ex-breath-ring 5.5s ease-in-out infinite',
            }}
          />
          <path
            d="M120 56C98 76 90 100 94 124C108 118 116 106 120 90C124 106 132 118 146 124C150 100 142 76 120 56Z"
            fill={SAGE}
          />
        </g>
      );
  }
}
