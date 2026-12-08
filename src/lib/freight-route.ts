// Coordinates are the centers of the two highlighted loading-bay thresholds.
// Road, centerline and animated trace share one path, so none can drift apart.
export const ORIGIN_DOCK = { x: 296.5, y: 330.5 };
export const DESTINATION_DOCK = { x: 707.5, y: 223 };
export const FREIGHT_ROUTE = `M${ORIGIN_DOCK.x} ${ORIGIN_DOCK.y} C350 361 405 390 375 425 C340 465 260 465 290 505 C345 570 435 555 510 510 L720 388 Q750 371 720 354 L630 302 Q600 285 630 268 L${DESTINATION_DOCK.x} ${DESTINATION_DOCK.y}`;
export const TRUCK_DOCK_CLEARANCE = 70;
