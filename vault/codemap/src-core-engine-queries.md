---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2059行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L49 **export** fn `def`
- L84 fn `baseDef`
- L111 fn `creatureIfMet`
- L123 fn `asTamaseed`
- L131 fn `withGodLinks`
- L152 **export** fn `godLinkKinds`
- L159 **export** fn `psychicBackDef`
- L170 fn `asSoul`
- L178 fn `withSouls`
- L198 fn `withSurvivors`
- L214 **export** fn `forbiddenDef`
- L238 **export** fn `isIgnored`
- L248 **export** fn `battleCards`
- L254 **export** fn `battleAndFields`
- L259 **export** fn `castleShields`
- L264 **export** fn `isCastleDef`
- L269 **export** fn `canSummonFromZone`
- L279 **export** fn `canChargeCard`
- L287 **export** fn `graveManaLocked`
- L293 **export** fn `zoneSummonSource`
- L313 fn `shieldCopyDef`
- L321 fn `hyperDef`
- L338 **export** fn `hyperizeCandidates`
- L356 **export** fn `manaHasAllCivs`
- L369 fn `payCivs`
- L376 fn `hasRace`
- L380 **export** fn `matchFilter`
- L390 **export** fn `matchTwinSpellSide`
- L399 fn `matchFilterImpl`
- L563 **export** fn `canTapAbility`
- L570 **export** fn `gearsOn`
- L575 **export** fn `matchFace`
- L599 **export** interface `ActiveStatic`
- L606 **export** fn `activeStatics`
- L610 fn `activeStaticsImpl`
- L633 **export** fn `abilitiesIgnored`
- L643 fn `faceUpShieldsIgnored`
- L647 fn `turnIgnored`
- L661 fn `permanentIgnores`
- L672 **export** fn `spellEffectsIgnored`
- L679 fn `namedIgnored`
- L688 **export** fn `cardLabel`
- L705 **export** fn `shieldTriggerIgnored`
- L722 **export** fn `shieldTriggerLocked`
- L730 fn `ownerMatches`
- L734 fn `appliesToCreature`
- L744 fn `mergeKeywords`
- L759 **export** fn `keywords`
- L763 fn `keywordsImpl`
- L790 **export** fn `withoutAttackLocks`
- L796 **export** fn `ignoresAttackLocks`
- L800 **export** fn `power`
- L804 fn `powerImpl`
- L827 **export** fn `foeCutCandidates`
- L831 **export** fn `breakerCount`
- L851 fn `justDiving`
- L858 **export** fn `isUntargetable`
- L873 **export** fn `cannotBeAttacked`
- L879 **export** fn `oncePerTurnCostMods`
- L900 **export** fn `effectiveCost`
- L908 fn `effectiveCostImpl`
- L1004 fn `civFloor`
- L1009 **export** fn `evolveCount`
- L1014 fn `bestEvolveTotal`
- L1021 **export** fn `tapDiscount`
- L1027 **export** fn `usesHyperEnergy`
- L1039 **export** fn `sasageruCandidates`
- L1051 **export** fn `minimalSacrifice`
- L1066 **export** fn `playLimitReached`
- L1081 **export** fn `isAura`
- L1085 **export** fn `isCrossGear`
- L1090 **export** fn `isGrCard`
- L1095 **export** fn `canCross`
- L1105 **export** fn `cannotLeaveNow`
- L1115 **export** fn `cannotLose`
- L1125 **export** fn `handProtected`
- L1130 **export** fn `forcedAttackers`
- L1136 **export** fn `entryBlocked`
- L1154 **export** fn `useBlocked`
- L1173 **export** fn `freeCross`
- L1178 **export** fn `crossCost`
- L1190 **export** fn `crossPayment`
- L1200 **export** fn `playRestriction`
- L1239 **export** fn `isSummoningSick`
- L1248 **export** fn `canAttackWith`
- L1252 fn `canAttackWithImpl`
- L1271 **export** fn `attackTargets`
- L1279 fn `attackTargetsImpl`
- L1326 **export** fn `blockersFor`
- L1356 fn `wantsPermanent`
- L1360 **export** fn `targetCandidates`
- L1389 **export** fn `countQuantity`
- L1424 **export** fn `evalCondition`
- L1651 fn `simpleSpec`
- L1656 **export** fn `multiEvolveSpec`
- L1661 **export** fn `evolveSourceCandidates`
- L1679 fn `slotsMatch`
- L1685 **export** fn `validEvolveSources`
- L1697 **export** fn `defaultEvolveSources`
- L1725 **export** fn `evolutionBases`
- L1747 fn `matchesEvolvesFrom`
- L1756 **export** fn `canBeEvolutionSource`
- L1770 **export** fn `choosePayment`
- L1778 **export** fn `untappedPaySources`
- L1786 **export** fn `manaNumber`
- L1792 **export** fn `payMana`
- L1845 fn `assignCivs`
- L1863 **export** fn `altCost`
- L1874 fn `altCostBase`
- L1901 **export** fn `altPayment`
- L1908 fn `spellUnpayable`
- L1912 **export** fn `altPlaysOf`
- L1929 **export** fn `altUsable`
- L1945 **export** fn `canPlayAlt`
- L1953 **export** fn `fushigiCandidates`
- L1957 **export** fn `canPlay`
- L1961 fn `canPlayImpl`
- L1982 **export** fn `untappedManaCount`
- L1987 **export** fn `resolvingSpells`
- L1994 **export** fn `handCards`
- L2001 **export** fn `zoneList`
- L2005 **export** fn `isIdle`
- L2009 **export** fn `instancesIn`
- L2014 **export** fn `swapOf`
- L2023 **export** fn `attackSwapCandidates`
- L2055 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1426 · and:1428 · or:1430 · compare:1432 · attackedThisTurn:1437 · linkedWith:1439 · extraTurnNow:1445 · selfIsEvolution:1447 · summonedThisTurn:1453 · castThisTurn:1455 · turnTally:1457 · chosenDistinctNames:1473 · didNot:1477 · leftBattleThisTurn:1479 · shieldLeftThisTurn:1481 · gravePutThisTurn:1483 · enteredFreeThisTurn:1485 · nthAttackThisTurn:1487 · enteredNamedThisTurn:1489 · firstAttackThisTurn:1491 · crossed:1493 · entry:1497 · godLinked:1506 · shieldForce:1508 · selfPower:1512 · paidWithRace:1517 · hadUnderCost:1519 · godLinkCount:1521 · selfMatches:1523 · attackingPlayer:1525 · shieldAddedThisTurn:1527 · discardedThisTurn:1529 · destroyedThisTurn:1531 · attackingCreature:1533 · abareAttack:1535 · firstOwnDestroyed:1539 · selfAttacking:1541 · civsInBattle:1543 · hostAlsoGear:1555 · otherEquipped:1559 · firstOfName:1561 · gearAttached:1563 · ownPowerLargest:1567 · underHas:1571 · leftTapped:1573 · manaMoreThanFoe:1575 · soulKinds:1577 · ownFirstTurn:1579 · battleWinsThisTurn:1581 · brokeShieldThisTurn:1583 · selfTapped:1585 · wonBattleThisTurn:1587 · selfEnteredThisTurn:1589 · attackedWithPower:1591 · subjectEnteredFree:1595 · enteredThisTurn:1597 · hasAura:1601 · olCrossed:1603 · underCount:1607 · opponentTurn:1609 · inExtraTurn:1611 · firstAttackOnMe:1613 · shieldsBrokenThisTurn:1615 · playedFreeThisTurn:1617 · enteredByRevolution:1621 · usedThisTurn:1623 · chosenMatches:1625 · selfEnteredByAlt:1629 · selfHyper:1631 · selfSealed:1633 · manaPutThisTurn:1635 · selfUntappedAtStart:1637 · firstTapThisTurn:1639

