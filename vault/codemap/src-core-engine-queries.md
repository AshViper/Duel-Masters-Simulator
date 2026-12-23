---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2063行）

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
- L564 **export** fn `canTapAbility`
- L571 **export** fn `gearsOn`
- L576 **export** fn `matchFace`
- L600 **export** interface `ActiveStatic`
- L607 **export** fn `activeStatics`
- L611 fn `activeStaticsImpl`
- L634 **export** fn `abilitiesIgnored`
- L644 fn `faceUpShieldsIgnored`
- L648 fn `turnIgnored`
- L662 fn `permanentIgnores`
- L673 **export** fn `spellEffectsIgnored`
- L680 fn `namedIgnored`
- L689 **export** fn `cardLabel`
- L706 **export** fn `shieldTriggerIgnored`
- L723 **export** fn `shieldTriggerLocked`
- L731 fn `ownerMatches`
- L735 fn `appliesToCreature`
- L745 fn `mergeKeywords`
- L760 **export** fn `keywords`
- L764 fn `keywordsImpl`
- L791 **export** fn `withoutAttackLocks`
- L797 **export** fn `ignoresAttackLocks`
- L801 **export** fn `power`
- L805 fn `powerImpl`
- L828 **export** fn `foeCutCandidates`
- L832 **export** fn `breakerCount`
- L852 fn `justDiving`
- L859 **export** fn `isUntargetable`
- L874 **export** fn `cannotBeAttacked`
- L880 **export** fn `oncePerTurnCostMods`
- L901 **export** fn `effectiveCost`
- L909 fn `effectiveCostImpl`
- L1005 fn `civFloor`
- L1010 **export** fn `evolveCount`
- L1015 fn `bestEvolveTotal`
- L1022 **export** fn `tapDiscount`
- L1028 **export** fn `usesHyperEnergy`
- L1040 **export** fn `sasageruCandidates`
- L1052 **export** fn `minimalSacrifice`
- L1067 **export** fn `playLimitReached`
- L1082 **export** fn `isAura`
- L1086 **export** fn `isCrossGear`
- L1091 **export** fn `isGrCard`
- L1096 **export** fn `canCross`
- L1106 **export** fn `cannotLeaveNow`
- L1117 **export** fn `cannotLose`
- L1127 **export** fn `handProtected`
- L1132 **export** fn `forcedAttackers`
- L1138 **export** fn `entryBlocked`
- L1156 **export** fn `useBlocked`
- L1175 **export** fn `freeCross`
- L1180 **export** fn `crossCost`
- L1192 **export** fn `crossPayment`
- L1202 **export** fn `playRestriction`
- L1241 **export** fn `isSummoningSick`
- L1250 **export** fn `canAttackWith`
- L1254 fn `canAttackWithImpl`
- L1273 **export** fn `attackTargets`
- L1281 fn `attackTargetsImpl`
- L1328 **export** fn `blockersFor`
- L1358 fn `wantsPermanent`
- L1362 **export** fn `targetCandidates`
- L1391 **export** fn `countQuantity`
- L1426 **export** fn `evalCondition`
- L1655 fn `simpleSpec`
- L1660 **export** fn `multiEvolveSpec`
- L1665 **export** fn `evolveSourceCandidates`
- L1683 fn `slotsMatch`
- L1689 **export** fn `validEvolveSources`
- L1701 **export** fn `defaultEvolveSources`
- L1729 **export** fn `evolutionBases`
- L1751 fn `matchesEvolvesFrom`
- L1760 **export** fn `canBeEvolutionSource`
- L1774 **export** fn `choosePayment`
- L1782 **export** fn `untappedPaySources`
- L1790 **export** fn `manaNumber`
- L1796 **export** fn `payMana`
- L1849 fn `assignCivs`
- L1867 **export** fn `altCost`
- L1878 fn `altCostBase`
- L1905 **export** fn `altPayment`
- L1912 fn `spellUnpayable`
- L1916 **export** fn `altPlaysOf`
- L1933 **export** fn `altUsable`
- L1949 **export** fn `canPlayAlt`
- L1957 **export** fn `fushigiCandidates`
- L1961 **export** fn `canPlay`
- L1965 fn `canPlayImpl`
- L1986 **export** fn `untappedManaCount`
- L1991 **export** fn `resolvingSpells`
- L1998 **export** fn `handCards`
- L2005 **export** fn `zoneList`
- L2009 **export** fn `isIdle`
- L2013 **export** fn `instancesIn`
- L2018 **export** fn `swapOf`
- L2027 **export** fn `attackSwapCandidates`
- L2059 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1428 · and:1430 · or:1432 · compare:1434 · attackedThisTurn:1439 · linkedWith:1441 · extraTurnNow:1447 · selfIsEvolution:1449 · summonedThisTurn:1455 · castThisTurn:1457 · turnTally:1459 · chosenDistinctNames:1475 · didNot:1479 · leftBattleThisTurn:1481 · shieldLeftThisTurn:1483 · gravePutThisTurn:1485 · enteredFreeThisTurn:1487 · nthAttackThisTurn:1489 · enteredNamedThisTurn:1491 · firstAttackThisTurn:1493 · crossed:1495 · entry:1499 · godLinked:1508 · shieldForce:1510 · selfPower:1514 · paidWithRace:1519 · hadUnderCost:1521 · godLinkCount:1523 · selfMatches:1525 · attackingPlayer:1527 · shieldAddedThisTurn:1529 · discardedThisTurn:1531 · destroyedThisTurn:1533 · attackingCreature:1535 · abareAttack:1537 · firstOwnDestroyed:1541 · selfAttacking:1543 · civsInBattle:1545 · hostAlsoGear:1557 · otherEquipped:1561 · firstOfName:1563 · gearAttached:1565 · ownPowerLargest:1569 · underHas:1573 · leftTapped:1575 · manaMoreThanFoe:1577 · soulKinds:1579 · ownFirstTurn:1581 · battleWinsThisTurn:1583 · brokeShieldThisTurn:1585 · selfTapped:1587 · wonBattleThisTurn:1589 · selfEnteredThisTurn:1591 · attackedWithPower:1593 · subjectEnteredFree:1597 · enteredThisTurn:1599 · hasAura:1603 · olCrossed:1607 · underCount:1611 · opponentTurn:1613 · inExtraTurn:1615 · firstAttackOnMe:1617 · shieldsBrokenThisTurn:1619 · playedFreeThisTurn:1621 · enteredByRevolution:1625 · usedThisTurn:1627 · chosenMatches:1629 · selfEnteredByAlt:1633 · selfHyper:1635 · selfSealed:1637 · manaPutThisTurn:1639 · selfUntappedAtStart:1641 · firstTapThisTurn:1643

