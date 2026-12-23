---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（1943行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L72 fn `baseDef`
- L96 fn `creatureIfMet`
- L108 fn `asTamaseed`
- L116 fn `withGodLinks`
- L137 **export** fn `godLinkKinds`
- L144 **export** fn `psychicBackDef`
- L156 fn `withSouls`
- L176 fn `withSurvivors`
- L190 **export** fn `forbiddenDef`
- L214 **export** fn `isIgnored`
- L224 **export** fn `battleCards`
- L230 **export** fn `battleAndFields`
- L235 **export** fn `castleShields`
- L240 **export** fn `isCastleDef`
- L245 **export** fn `canSummonFromZone`
- L255 **export** fn `canChargeCard`
- L263 **export** fn `graveManaLocked`
- L269 **export** fn `zoneSummonSource`
- L289 fn `shieldCopyDef`
- L297 fn `hyperDef`
- L314 **export** fn `hyperizeCandidates`
- L332 **export** fn `manaHasAllCivs`
- L345 fn `payCivs`
- L352 fn `hasRace`
- L356 **export** fn `matchFilter`
- L366 **export** fn `matchTwinSpellSide`
- L375 fn `matchFilterImpl`
- L529 **export** fn `canTapAbility`
- L536 **export** fn `gearsOn`
- L541 **export** fn `matchFace`
- L565 **export** interface `ActiveStatic`
- L572 **export** fn `activeStatics`
- L576 fn `activeStaticsImpl`
- L599 **export** fn `abilitiesIgnored`
- L607 fn `turnIgnored`
- L621 fn `permanentIgnores`
- L632 **export** fn `spellEffectsIgnored`
- L639 fn `namedIgnored`
- L648 **export** fn `cardLabel`
- L665 **export** fn `shieldTriggerIgnored`
- L682 **export** fn `shieldTriggerLocked`
- L690 fn `ownerMatches`
- L694 fn `appliesToCreature`
- L704 fn `mergeKeywords`
- L719 **export** fn `keywords`
- L723 fn `keywordsImpl`
- L749 **export** fn `withoutAttackLocks`
- L755 **export** fn `ignoresAttackLocks`
- L759 **export** fn `power`
- L763 fn `powerImpl`
- L785 **export** fn `foeCutCandidates`
- L789 **export** fn `breakerCount`
- L809 fn `justDiving`
- L816 **export** fn `isUntargetable`
- L829 **export** fn `cannotBeAttacked`
- L835 **export** fn `oncePerTurnCostMods`
- L856 **export** fn `effectiveCost`
- L864 fn `effectiveCostImpl`
- L945 fn `civFloor`
- L950 **export** fn `evolveCount`
- L955 fn `bestEvolveTotal`
- L962 **export** fn `usesHyperEnergy`
- L974 **export** fn `sasageruCandidates`
- L986 **export** fn `minimalSacrifice`
- L1001 **export** fn `playLimitReached`
- L1016 **export** fn `isAura`
- L1020 **export** fn `isCrossGear`
- L1025 **export** fn `isGrCard`
- L1030 **export** fn `canCross`
- L1040 **export** fn `cannotLeaveNow`
- L1050 **export** fn `cannotLose`
- L1060 **export** fn `handProtected`
- L1065 **export** fn `forcedAttackers`
- L1071 **export** fn `entryBlocked`
- L1088 **export** fn `useBlocked`
- L1107 **export** fn `freeCross`
- L1112 **export** fn `crossCost`
- L1124 **export** fn `crossPayment`
- L1129 **export** fn `playRestriction`
- L1166 **export** fn `isSummoningSick`
- L1175 **export** fn `canAttackWith`
- L1179 fn `canAttackWithImpl`
- L1198 **export** fn `attackTargets`
- L1206 fn `attackTargetsImpl`
- L1253 **export** fn `blockersFor`
- L1283 fn `wantsPermanent`
- L1287 **export** fn `targetCandidates`
- L1316 **export** fn `countQuantity`
- L1350 **export** fn `evalCondition`
- L1565 fn `simpleSpec`
- L1570 **export** fn `multiEvolveSpec`
- L1575 **export** fn `evolveSourceCandidates`
- L1593 fn `slotsMatch`
- L1599 **export** fn `validEvolveSources`
- L1611 **export** fn `defaultEvolveSources`
- L1639 **export** fn `evolutionBases`
- L1657 fn `matchesEvolvesFrom`
- L1666 **export** fn `canBeEvolutionSource`
- L1680 **export** fn `choosePayment`
- L1687 **export** fn `untappedPaySources`
- L1695 **export** fn `manaNumber`
- L1701 **export** fn `payMana`
- L1753 fn `assignCivs`
- L1771 **export** fn `altCost`
- L1782 fn `altCostBase`
- L1805 **export** fn `altPayment`
- L1810 **export** fn `altPlaysOf`
- L1827 **export** fn `altUsable`
- L1843 **export** fn `canPlayAlt`
- L1851 **export** fn `fushigiCandidates`
- L1855 **export** fn `canPlay`
- L1859 fn `canPlayImpl`
- L1880 **export** fn `untappedManaCount`
- L1885 **export** fn `resolvingSpells`
- L1892 **export** fn `handCards`
- L1899 **export** fn `zoneList`
- L1903 **export** fn `isIdle`
- L1907 **export** fn `instancesIn`
- L1912 **export** fn `attackSwapCandidates`
- L1939 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1352 · and:1354 · or:1356 · compare:1358 · attackedThisTurn:1363 · linkedWith:1365 · extraTurnNow:1371 · selfIsEvolution:1373 · summonedThisTurn:1379 · castThisTurn:1381 · turnTally:1383 · chosenDistinctNames:1397 · didNot:1401 · leftBattleThisTurn:1403 · shieldLeftThisTurn:1405 · gravePutThisTurn:1407 · enteredFreeThisTurn:1409 · nthAttackThisTurn:1411 · enteredNamedThisTurn:1413 · firstAttackThisTurn:1415 · crossed:1417 · entry:1421 · godLinked:1430 · shieldForce:1432 · selfPower:1436 · paidWithRace:1441 · hadUnderCost:1443 · godLinkCount:1445 · selfMatches:1447 · attackingPlayer:1449 · shieldAddedThisTurn:1451 · discardedThisTurn:1453 · destroyedThisTurn:1455 · attackingCreature:1457 · abareAttack:1459 · firstOwnDestroyed:1463 · selfAttacking:1465 · civsInBattle:1467 · gearAttached:1479 · ownPowerLargest:1483 · underHas:1487 · leftTapped:1489 · manaMoreThanFoe:1491 · soulKinds:1493 · ownFirstTurn:1495 · battleWinsThisTurn:1497 · brokeShieldThisTurn:1499 · selfTapped:1501 · wonBattleThisTurn:1503 · selfEnteredThisTurn:1505 · attackedWithPower:1507 · subjectEnteredFree:1511 · enteredThisTurn:1513 · hasAura:1517 · olCrossed:1519 · underCount:1523 · opponentTurn:1525 · inExtraTurn:1527 · shieldsBrokenThisTurn:1529 · playedFreeThisTurn:1531 · enteredByRevolution:1535 · usedThisTurn:1537 · chosenMatches:1539 · selfEnteredByAlt:1543 · selfHyper:1545 · selfSealed:1547 · manaPutThisTurn:1549 · selfUntappedAtStart:1551 · firstTapThisTurn:1553

