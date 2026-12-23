---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（1849行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L60 fn `baseDef`
- L84 fn `creatureIfMet`
- L96 fn `asTamaseed`
- L104 fn `withGodLinks`
- L125 **export** fn `godLinkKinds`
- L132 **export** fn `psychicBackDef`
- L144 fn `withSouls`
- L164 fn `withSurvivors`
- L178 **export** fn `forbiddenDef`
- L202 **export** fn `isIgnored`
- L212 **export** fn `battleCards`
- L218 **export** fn `battleAndFields`
- L223 **export** fn `castleShields`
- L227 **export** fn `isCastleDef`
- L232 **export** fn `canSummonFromZone`
- L242 **export** fn `canChargeCard`
- L250 **export** fn `graveManaLocked`
- L256 **export** fn `zoneSummonSource`
- L273 fn `shieldCopyDef`
- L281 fn `hyperDef`
- L298 **export** fn `hyperizeCandidates`
- L316 **export** fn `manaHasAllCivs`
- L329 fn `payCivs`
- L336 fn `hasRace`
- L340 **export** fn `matchFilter`
- L350 **export** fn `matchTwinSpellSide`
- L359 fn `matchFilterImpl`
- L505 **export** fn `canTapAbility`
- L512 **export** fn `gearsOn`
- L517 **export** fn `matchFace`
- L541 **export** interface `ActiveStatic`
- L548 **export** fn `activeStatics`
- L552 fn `activeStaticsImpl`
- L573 **export** fn `abilitiesIgnored`
- L581 fn `turnIgnored`
- L595 fn `permanentIgnores`
- L606 **export** fn `spellEffectsIgnored`
- L613 fn `namedIgnored`
- L622 **export** fn `cardLabel`
- L639 **export** fn `shieldTriggerIgnored`
- L656 **export** fn `shieldTriggerLocked`
- L664 fn `ownerMatches`
- L668 fn `appliesToCreature`
- L678 fn `mergeKeywords`
- L693 **export** fn `keywords`
- L697 fn `keywordsImpl`
- L714 **export** fn `withoutAttackLocks`
- L720 **export** fn `ignoresAttackLocks`
- L724 **export** fn `power`
- L728 fn `powerImpl`
- L748 **export** fn `breakerCount`
- L768 fn `justDiving`
- L775 **export** fn `isUntargetable`
- L788 **export** fn `cannotBeAttacked`
- L794 **export** fn `oncePerTurnCostMods`
- L815 **export** fn `effectiveCost`
- L823 fn `effectiveCostImpl`
- L893 fn `civFloor`
- L898 **export** fn `evolveCount`
- L903 fn `bestEvolveTotal`
- L910 **export** fn `usesHyperEnergy`
- L922 **export** fn `sasageruCandidates`
- L934 **export** fn `minimalSacrifice`
- L949 **export** fn `playLimitReached`
- L964 **export** fn `isAura`
- L968 **export** fn `isCrossGear`
- L973 **export** fn `isGrCard`
- L978 **export** fn `canCross`
- L988 **export** fn `cannotLeaveNow`
- L998 **export** fn `cannotLose`
- L1008 **export** fn `handProtected`
- L1013 **export** fn `forcedAttackers`
- L1019 **export** fn `entryBlocked`
- L1035 **export** fn `useBlocked`
- L1053 **export** fn `freeCross`
- L1058 **export** fn `crossCost`
- L1070 **export** fn `crossPayment`
- L1075 **export** fn `playRestriction`
- L1111 **export** fn `isSummoningSick`
- L1120 **export** fn `canAttackWith`
- L1124 fn `canAttackWithImpl`
- L1143 **export** fn `attackTargets`
- L1147 fn `attackTargetsImpl`
- L1192 **export** fn `blockersFor`
- L1222 fn `wantsPermanent`
- L1226 **export** fn `targetCandidates`
- L1255 **export** fn `countQuantity`
- L1283 **export** fn `evalCondition`
- L1482 fn `simpleSpec`
- L1487 **export** fn `multiEvolveSpec`
- L1492 **export** fn `evolveSourceCandidates`
- L1510 fn `slotsMatch`
- L1516 **export** fn `validEvolveSources`
- L1528 **export** fn `defaultEvolveSources`
- L1556 **export** fn `evolutionBases`
- L1574 fn `matchesEvolvesFrom`
- L1583 **export** fn `canBeEvolutionSource`
- L1597 **export** fn `choosePayment`
- L1604 **export** fn `untappedPaySources`
- L1612 **export** fn `manaNumber`
- L1618 **export** fn `payMana`
- L1670 fn `assignCivs`
- L1688 **export** fn `altCost`
- L1711 **export** fn `altPayment`
- L1716 **export** fn `altPlaysOf`
- L1733 **export** fn `altUsable`
- L1749 **export** fn `canPlayAlt`
- L1757 **export** fn `fushigiCandidates`
- L1761 **export** fn `canPlay`
- L1765 fn `canPlayImpl`
- L1786 **export** fn `untappedManaCount`
- L1791 **export** fn `resolvingSpells`
- L1798 **export** fn `handCards`
- L1805 **export** fn `zoneList`
- L1809 **export** fn `isIdle`
- L1813 **export** fn `instancesIn`
- L1818 **export** fn `attackSwapCandidates`
- L1845 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1285 · and:1287 · or:1289 · compare:1291 · attackedThisTurn:1296 · linkedWith:1298 · extraTurnNow:1304 · selfIsEvolution:1306 · summonedThisTurn:1312 · castThisTurn:1314 · turnTally:1316 · chosenDistinctNames:1328 · didNot:1332 · leftBattleThisTurn:1334 · shieldLeftThisTurn:1336 · gravePutThisTurn:1338 · enteredFreeThisTurn:1340 · nthAttackThisTurn:1342 · enteredNamedThisTurn:1344 · firstAttackThisTurn:1346 · crossed:1348 · entry:1352 · godLinked:1361 · shieldForce:1363 · selfPower:1367 · paidWithRace:1372 · hadUnderCost:1374 · godLinkCount:1376 · selfMatches:1378 · attackingPlayer:1380 · shieldAddedThisTurn:1382 · discardedThisTurn:1384 · destroyedThisTurn:1386 · selfAttacking:1388 · civsInBattle:1390 · gearAttached:1402 · ownPowerLargest:1406 · underHas:1410 · leftTapped:1412 · manaMoreThanFoe:1414 · soulKinds:1416 · ownFirstTurn:1418 · battleWinsThisTurn:1420 · brokeShieldThisTurn:1422 · selfTapped:1424 · wonBattleThisTurn:1426 · selfEnteredThisTurn:1428 · attackedWithPower:1430 · subjectEnteredFree:1434 · enteredThisTurn:1436 · underCount:1440 · opponentTurn:1442 · inExtraTurn:1444 · shieldsBrokenThisTurn:1446 · playedFreeThisTurn:1448 · enteredByRevolution:1452 · usedThisTurn:1454 · chosenMatches:1456 · selfEnteredByAlt:1460 · selfHyper:1462 · selfSealed:1464 · manaPutThisTurn:1466 · selfUntappedAtStart:1468 · firstTapThisTurn:1470

