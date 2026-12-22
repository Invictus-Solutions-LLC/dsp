import React from 'react';

type Props = {
    scheme: PaintScheme;
    // The colours being painted over; the new body colour rolls across them.
    previous: PaintScheme;
};

const BATTENS = Array.from({ length: 27 }, (_, index) => { return 134 + index * 14; });
const POSTS = [326, 388, 506];
const BALUSTERS = Array.from({ length: 9 }, (_, index) => { return 397 + index * 13; });
const ROOF_SEAMS = [170, 200, 230, 260, 290, 320, 350, 380, 410, 440, 470];
// The shaded side of each near peak: summit, next valley, foot of the ridge.
const RIDGE_FACES = [
    'M58 250L96 268L76 360Z',
    'M150 214L198 246L168 360Z',
    'M250 196L306 236L272 360Z',
    'M362 188L420 230L384 360Z',
    'M470 194L528 240L494 360Z',
    'M584 208L640 250V430H604Z',
];
const FRONDS = [-168, -140, -112, -80, -48, -18, 12];

function Window({ x, y, width, height, trim }: { x: number; y: number; width: number; height: number; trim: string }) {
    const slats = Array.from({ length: Math.floor(height / 9) - 1 }, (_, index) => { return y + 9 * (index + 1); });
    return (
        <g>
            <rect x={x - 6} y={y - 6} width={width + 12} height={height + 12} fill={trim} className='transition-[fill] duration-700' />
            <rect x={x} y={y} width={width} height={height} fill='var(--scene-glass)' />
            {slats.map((slat) => {
                return <line key={slat} x1={x} x2={x + width} y1={slat} y2={slat} stroke='var(--scene-glass-line)' strokeWidth='1.5' />;
            })}
            <rect x={x + width / 2 - 2.5} y={y} width='5' height={height} fill={trim} className='transition-[fill] duration-700' />
        </g>
    );
}

function Palm({ x, y, height, scale }: { x: number; y: number; height: number; scale: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d={`M-5 0 C-2 ${-height * 0.4} 4 ${-height * 0.7} 10 ${-height} L16 ${-height} C11 ${-height * 0.7} 6 ${-height * 0.4} 6 0Z`}
                fill='var(--scene-leaf-dark)'
            />
            <g transform={`translate(13 ${-height}) scale(${scale})`}>
                {FRONDS.map((angle, index) => {
                    return (
                        <path
                            key={angle}
                            transform={`rotate(${angle})`}
                            d='M0 0C22 -16 52 -14 78 10C54 0 26 2 0 6Z'
                            fill={index % 2 ? 'var(--scene-leaf)' : 'var(--scene-leaf-dark)'}
                        />
                    );
                })}
            </g>
        </g>
    );
}

// A raised plantation-style house below the Koʻolau. Everything except the
// three painted surfaces takes its colour from the theme, so the same drawing
// is mid-morning in light mode and dusk, windows lit, in dark mode.
function HouseScene({ scheme, previous }: Props) {
    const paint = 'transition-[fill] duration-700 motion-reduce:transition-none';

    return (
        <svg
            viewBox='0 0 640 480'
            role='img'
            aria-label={`Plantation-style house painted ${scheme.bodyName}, with ${scheme.trimName} trim and a ${scheme.doorName} door`}
            className='scene block h-auto w-full'
        >
            <defs>
                <linearGradient id='scene-sky' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='0' stopColor='var(--scene-sky-top)' />
                    <stop offset='0.75' stopColor='var(--scene-sky-low)' />
                </linearGradient>
            </defs>

            <rect width='640' height='480' fill='url(#scene-sky)' />
            <circle cx='118' cy='92' r='30' fill='var(--scene-sun)' />

            {/* Fluted ridgelines: the far range, then the near one with folds. */}
            <path d='M0 236L46 196L84 208L132 150L166 172L214 112L252 140L300 92L344 134L388 104L436 156L482 122L534 172L580 148L640 196V400H0Z' fill='var(--scene-ridge-far)' />
            <path d='M0 290L58 250L96 268L150 214L198 246L250 196L306 236L362 188L420 230L470 194L528 240L584 208L640 250V430H0Z' fill='var(--scene-ridge-near)' />
            {RIDGE_FACES.map((face) => {
                return <path key={face} d={face} fill='var(--scene-ridge-fold)' opacity='0.55' />;
            })}

            <Palm x={70} y={420} height={196} scale={1} />
            <Palm x={588} y={424} height={150} scale={0.8} />

            <path d='M0 404C120 388 220 394 330 396S560 390 640 404V480H0Z' fill='var(--scene-lawn)' />

            {/* Raised floor and lattice */}
            <rect x='132' y='392' width='376' height='28' fill='var(--scene-leaf-dark)' opacity='0.75' />
            {[140, 200, 262, 326, 388, 446, 502].map((x) => {
                return <rect key={x} x={x - 4} y='392' width='10' height='30' fill={scheme.trim} className={paint} />;
            })}

            {/* Walls: old coat underneath, new coat rolled over it. */}
            <rect x='130' y='250' width='380' height='144' fill={previous.body} />
            <rect
                key={scheme.id}
                data-testid='house-body'
                x='130'
                y='250'
                width='380'
                height='144'
                fill={scheme.body}
                className={previous.id === scheme.id ? '' : 'animate-roll motion-reduce:animate-none'}
                style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
            />
            {BATTENS.map((x) => {
                return <line key={x} x1={x} x2={x} y1='256' y2='392' stroke='#0f2747' strokeOpacity='0.13' strokeWidth='2' />;
            })}

            <Window x={160} y={296} width={58} height={62} trim={scheme.trim} />
            <Window x={242} y={296} width={58} height={62} trim={scheme.trim} />

            <path d='M130 262H326V270H130Z' fill='var(--scene-shade)' />
            <path d='M326 262H510V284H326Z' fill='var(--scene-shade)' />

            {/* Lānai: door and window sit back in the shade of the roof. */}
            <rect x='337' y='290' width='42' height='102' fill={scheme.trim} className={paint} />
            <rect x='342' y='296' width='32' height='96' fill={scheme.door} className={paint} />
            <rect x='347' y='302' width='22' height='34' fill='#0f2747' fillOpacity='0.16' />
            <rect x='347' y='344' width='22' height='40' fill='#0f2747' fillOpacity='0.16' />
            <circle cx='369' cy='346' r='2.2' fill='#f5c445' />
            <Window x={418} y={300} width={64} height={48} trim={scheme.trim} />

            <rect x='126' y='388' width='388' height='8' fill={scheme.trim} className={paint} />
            {POSTS.map((x) => {
                return <rect key={x} x={x - 4} y='262' width='9' height='128' fill={scheme.trim} className={paint} />;
            })}
            <rect x='388' y='354' width='122' height='6' fill={scheme.trim} className={paint} />
            {BALUSTERS.map((x) => {
                return <rect key={x} x={x} y='358' width='4' height='32' fill={scheme.trim} className={paint} />;
            })}

            {/* Double-pitched hip roof */}
            <path d='M96 262L186 208L246 152H398L456 208L544 262Z' fill='var(--scene-roof)' />
            <path
                d={ROOF_SEAMS.map((x) => { return `M${x} 262L${320 + (x - 320) * 0.78} 208`; }).join('') +
                    ROOF_SEAMS.slice(2, 9).map((x) => { return `M${320 + (x - 320) * 0.98} 208L${320 + (x - 320) * 0.66} 152`; }).join('')}
                stroke='var(--scene-roof-line)'
                strokeWidth='2'
                fill='none'
            />
            <path d='M186 208H456' stroke='var(--scene-roof-line)' strokeWidth='3' />
            <rect x='94' y='260' width='452' height='10' fill={scheme.trim} className={paint} />

            {/* Steps */}
            {[0, 1, 2].map((step) => {
                return <rect key={step} x={329 - step * 5} y={396 + step * 10} width={58 + step * 10} height='10' fill={scheme.trim} className={paint} />;
            })}
            {[0, 1, 2].map((step) => {
                return <rect key={step} x={329 - step * 5} y={403 + step * 10} width={58 + step * 10} height='3' fill='#0f2747' fillOpacity='0.28' />;
            })}

            <path d='M0 440C150 420 300 424 420 428S580 424 640 434V480H0Z' fill='var(--scene-lawn-near)' />

            {/* Planting along the foundation */}
            <g fill='var(--scene-leaf)'>
                <path d='M118 430C104 402 126 384 144 396C152 376 184 378 186 398C206 390 224 408 214 430Z' />
                <path d='M424 430C416 408 436 394 452 404C464 386 494 390 494 408C514 402 528 416 522 430Z' />
            </g>
            <g fill={scheme.door} className={paint}>
                {[[140, 408], [160, 396], [178, 412], [200, 408], [444, 414], [468, 402], [488, 416], [506, 412]].map(([cx, cy]) => {
                    return <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r='4.5' />;
                })}
            </g>
        </svg>
    );
}

export default HouseScene;
