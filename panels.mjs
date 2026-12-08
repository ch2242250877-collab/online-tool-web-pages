import {mountFluid} from './fluid-controls.mjs?v=13';
import {mountTool as creative} from './workbenches.mjs';
import {mountNative} from './native-tools.mjs?v=18';
import {mountStudio} from './studio.mjs?v=12';
import {mountPort} from './ports.mjs?v=18';
import {mountDivination} from './divination.mjs';
export const mountTool=(id,node)=>id==='fluid'?mountFluid(node):['tarot','iching'].includes(id)?mountDivination(id,node):['signature','textcard'].includes(id)?mountStudio(id,node):['tetris','breakout'].includes(id)?mountPort(id,node):['notes','focus','image','2048','mines'].includes(id)?mountNative(id,node):creative(id,node);
