---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（1768行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L72 fn `creatureIfMet`
- L84 fn `asTamaseed`
- L92 fn `withGodLinks`
- L113 **export** fn `godLinkKinds`
- L120 **export** fn `psychicBackDef`
- L132 fn `withSouls`
- L152 fn `withSurvivors`
- L166 **export** fn `forbiddenDef`
- L190 **export** fn `isIgnored`
- L200 **export** fn `battleCards`
- L206 **export** fn `battleAndFields`
- L211 **export** fn `castleShields`
- L215 **export** fn `isCastleDef`
- L220 **export** fn `canSummonFromZone`
- L230 **export** fn `canChargeCard`
- L238 **export** fn `graveManaLocked`
- L244 **export** fn `zoneSummonSource`
- L261 fn `shieldCopyDef`
- L269 fn `hyperDef`
- L286 **export** fn `hyperizeCandidates`
- L304 **export** fn `manaHasAllCivs`
- L317 fn `payCivs`
- L324 fn `hasRace`
- L328 **export** fn `matchFilter`
- L338 **export** fn `matchTwinSpellSide`
- L347 fn `matchFilterImpl`
- L478 **export** fn `canTapAbility`
- L485 **export** fn `gearsOn`
- L490 **export** fn `matchFace`
- L513 **export** interface `ActiveStatic`
- L520 **export** fn `activeStatics`
- L524 fn `activeStaticsImpl`
- L545 **export** fn `abilitiesIgnored`
- L553 fn `turnIgnored`
- L567 fn `permanentIgnores`
- L578 **export** fn `spellEffectsIgnored`
- L585 fn `namedIgnored`
- L594 **export** fn `cardLabel`
- L611 **export** fn `shieldTriggerIgnored`
- L628 **export** fn `shieldTriggerLocked`
- L636 fn `ownerMatches`
- L640 fn `appliesToCreature`
- L650 fn `mergeKeywords`
- L665 **export** fn `keywords`
- L669 fn `keywordsImpl`
- L686 **export** fn `withoutAttackLocks`
- L692 **export** fn `ignoresAttackLocks`
- L696 **export** fn `power`
- L700 fn `powerImpl`
- L720 **export** fn `breakerCount`
- L740 fn `justDiving`
- L747 **export** fn `isUntargetable`
- L759 **export** fn `cannotBeAttacked`
- L765 **export** fn `oncePerTurnCostMods`
- L786 **export** fn `effectiveCost`
- L790 fn `effectiveCostImpl`
- L860 fn `civFloor`
- L865 **export** fn `evolveCount`
- L870 fn `bestEvolveTotal`
- L877 **export** fn `usesHyperEnergy`
- L885 **export** fn `sasageruCandidates`
- L897 **export** fn `minimalSacrifice`
- L912 **export** fn `playLimitReached`
- L927 **export** fn `isAura`
- L931 **export** fn `isCrossGear`
- L936 **export** fn `isGrCard`
- L941 **export** fn `canCross`
- L951 **export** fn `cannotLeaveNow`
- L961 **export** fn `cannotLose`
- L971 **export** fn `handProtected`
- L976 **export** fn `forcedAttackers`
- L982 **export** fn `entryBlocked`
- L993 **export** fn `useBlocked`
- L1011 **export** fn `freeCross`
- L1016 **export** fn `crossCost`
- L1028 **export** fn `crossPayment`
- L1033 **export** fn `playRestriction`
- L1067 **export** fn `isSummoningSick`
- L1076 **export** fn `canAttackWith`
- L1080 fn `canAttackWithImpl`
- L1099 **export** fn `attackTargets`
- L1103 fn `attackTargetsImpl`
- L1142 **export** fn `blockersFor`
- L1172 fn `wantsPermanent`
- L1176 **export** fn `targetCandidates`
- L1205 **export** fn `countQuantity`
- L1233 **export** fn `evalCondition`
- L1424 fn `simpleSpec`
- L1429 **export** fn `multiEvolveSpec`
- L1434 **export** fn `evolveSourceCandidates`
- L1447 **export** fn `validEvolveSources`
- L1458 **export** fn `defaultEvolveSources`
- L1482 **export** fn `evolutionBases`
- L1498 fn `matchesEvolvesFrom`
- L1507 **export** fn `canBeEvolutionSource`
- L1521 **export** fn `choosePayment`
- L1528 **export** fn `untappedPaySources`
- L1536 **export** fn `manaNumber`
- L1541 **export** fn `payMana`
- L1589 fn `assignCivs`
- L1607 **export** fn `altCost`
- L1630 **export** fn `altPayment`
- L1635 **export** fn `altPlaysOf`
- L1652 **export** fn `altUsable`
- L1668 **export** fn `canPlayAlt`
- L1676 **export** fn `fushigiCandidates`
- L1680 **export** fn `canPlay`
- L1684 fn `canPlayImpl`
- L1705 **export** fn `untappedManaCount`
- L1710 **export** fn `resolvingSpells`
- L1717 **export** fn `handCards`
- L1724 **export** fn `zoneList`
- L1728 **export** fn `isIdle`
- L1732 **export** fn `instancesIn`
- L1737 **export** fn `attackSwapCandidates`
- L1764 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1235 · and:1237 · or:1239 · compare:1241 · attackedThisTurn:1246 · linkedWith:1248 · extraTurnNow:1254 · selfIsEvolution:1256 · summonedThisTurn:1262 · castThisTurn:1264 · turnTally:1266 · chosenDistinctNames:1278 · didNot:1282 · leftBattleThisTurn:1284 · shieldLeftThisTurn:1286 · gravePutThisTurn:1288 · enteredFreeThisTurn:1290 · nthAttackThisTurn:1292 · enteredNamedThisTurn:1294 · firstAttackThisTurn:1296 · crossed:1298 · entry:1302 · godLinked:1311 · shieldForce:1313 · selfPower:1317 · paidWithRace:1322 · hadUnderCost:1324 · godLinkCount:1326 · selfMatches:1328 · attackingPlayer:1330 · shieldAddedThisTurn:1332 · discardedThisTurn:1334 · destroyedThisTurn:1336 · selfAttacking:1338 · civsInBattle:1340 · gearAttached:1352 · ownPowerLargest:1356 · underHas:1360 · leftTapped:1362 · manaMoreThanFoe:1364 · selfTapped:1366 · wonBattleThisTurn:1368 · selfEnteredThisTurn:1370 · attackedWithPower:1372 · subjectEnteredFree:1376 · enteredThisTurn:1378 · underCount:1382 · opponentTurn:1384 · inExtraTurn:1386 · shieldsBrokenThisTurn:1388 · playedFreeThisTurn:1390 · enteredByRevolution:1394 · usedThisTurn:1396 · chosenMatches:1398 · selfEnteredByAlt:1402 · selfHyper:1404 · selfSealed:1406 · manaPutThisTurn:1408 · selfUntappedAtStart:1410 · firstTapThisTurn:1412

