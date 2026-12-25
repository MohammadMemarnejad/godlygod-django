import {
  createMonumentMaterials,
  createEmpireStateBuilding,
  createChryslerBuilding,
  createStatueOfLiberty,
  createSkyscraperCluster,
  createBigBen,
  createWestminsterWing,
  createTowerBridge,
  createTombOfCyrus,
  createPasargadaeColonnade,
  createAchaemenidColumn
} from './monuments/index.js';

/**
 * Adapter class maintaining 100% backward compatibility for RoadSceneController,
 * delegating to the modular monument generators in src/3d/monuments/.
 */
export class LandmarkModels {
  constructor() {
    this.materials = createMonumentMaterials();
    // Expose individual material handles for backward compatibility
    this.matNyConcrete = this.materials.nyConcrete;
    this.matNyGranite = this.materials.nyGranite;
    this.matNySteel = this.materials.nySteel;
    this.matNyGlow = this.materials.nyGlow;
    this.matNyBronze = this.materials.nyBronze;
    this.matLondonStone = this.materials.londonStone;
    this.matLondonStoneLight = this.materials.londonStoneLight;
    this.matLondonRoof = this.materials.londonRoof;
    this.matLondonClockFace = this.materials.londonClockFace;
    this.matLondonClockTrim = this.materials.londonClockTrim;
    this.matCyrusLimestone = this.materials.cyrusLimestone;
    this.matCyrusStoneHighlight = this.materials.cyrusStoneHighlight;
    this.matPersianGold = this.materials.persianGold;
    this.matRecessShade = this.materials.recessShade;
    this.matCreamAccent = this.materials.creamAccent;
  }

  createEmpireStateBuilding() {
    return createEmpireStateBuilding(this.materials);
  }

  createChryslerBuilding() {
    return createChryslerBuilding(this.materials);
  }

  createStatueOfLiberty() {
    return createStatueOfLiberty(this.materials);
  }

  createSkyscraperCluster() {
    return createSkyscraperCluster(this.materials);
  }

  createBigBen() {
    return createBigBen(this.materials);
  }

  createWestminsterWing() {
    return createWestminsterWing(this.materials);
  }

  createTowerBridge() {
    return createTowerBridge(this.materials);
  }

  createTombOfCyrus() {
    return createTombOfCyrus(this.materials);
  }

  createPasargadaeColonnade() {
    return createPasargadaeColonnade(this.materials);
  }

  createAchaemenidColumn() {
    return createAchaemenidColumn(this.materials);
  }
}
