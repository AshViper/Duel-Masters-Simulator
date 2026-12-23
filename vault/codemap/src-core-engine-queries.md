---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2069行）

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
- L1176 **export** fn `freeCross`
- L1181 **export** fn `crossCost`
- L1193 **export** fn `crossPayment`
- L1203 **export** fn `playRestriction`
- L1242 **export** fn `isSummoningSick`
- L1251 **export** fn `canAttackWith`
- L1255 fn `canAttackWithImpl`
- L1275 **export** fn `attackTargets`
- L1283 fn `attackTargetsImpl`
- L1334 **export** fn `blockersFor`
- L1364 fn `wantsPermanent`
- L1368 **export** fn `targetCandidates`
- L1397 **export** fn `countQuantity`
- L1432 **export** fn `evalCondition`
- L1661 fn `simpleSpec`
- L1666 **export** fn `multiEvolveSpec`
- L1671 **export** fn `evolveSourceCandidates`
- L1689 fn `slotsMatch`
- L1695 **export** fn `validEvolveSources`
- L1707 **export** fn `defaultEvolveSources`
- L1735 **export** fn `evolutionBases`
- L1757 fn `matchesEvolvesFrom`
- L1766 **export** fn `canBeEvolutionSource`
- L1780 **export** fn `choosePayment`
- L1788 **export** fn `untappedPaySources`
- L1796 **export** fn `manaNumber`
- L1802 **export** fn `payMana`
- L1855 fn `assignCivs`
- L1873 **export** fn `altCost`
- L1884 fn `altCostBase`
- L1911 **export** fn `altPayment`
- L1918 fn `spellUnpayable`
- L1922 **export** fn `altPlaysOf`
- L1939 **export** fn `altUsable`
- L1955 **export** fn `canPlayAlt`
- L1963 **export** fn `fushigiCandidates`
- L1967 **export** fn `canPlay`
- L1971 fn `canPlayImpl`
- L1992 **export** fn `untappedManaCount`
- L1997 **export** fn `resolvingSpells`
- L2004 **export** fn `handCards`
- L2011 **export** fn `zoneList`
- L2015 **export** fn `isIdle`
- L2019 **export** fn `instancesIn`
- L2024 **export** fn `swapOf`
- L2033 **export** fn `attackSwapCandidates`
- L2065 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1434 · and:1436 · or:1438 · compare:1440 · attackedThisTurn:1445 · linkedWith:1447 · extraTurnNow:1453 · selfIsEvolution:1455 · summonedThisTurn:1461 · castThisTurn:1463 · turnTally:1465 · chosenDistinctNames:1481 · didNot:1485 · leftBattleThisTurn:1487 · shieldLeftThisTurn:1489 · gravePutThisTurn:1491 · enteredFreeThisTurn:1493 · nthAttackThisTurn:1495 · enteredNamedThisTurn:1497 · firstAttackThisTurn:1499 · crossed:1501 · entry:1505 · godLinked:1514 · shieldForce:1516 · selfPower:1520 · paidWithRace:1525 · hadUnderCost:1527 · godLinkCount:1529 · selfMatches:1531 · attackingPlayer:1533 · shieldAddedThisTurn:1535 · discardedThisTurn:1537 · destroyedThisTurn:1539 · attackingCreature:1541 · abareAttack:1543 · firstOwnDestroyed:1547 · selfAttacking:1549 · civsInBattle:1551 · hostAlsoGear:1563 · otherEquipped:1567 · firstOfName:1569 · gearAttached:1571 · ownPowerLargest:1575 · underHas:1579 · leftTapped:1581 · manaMoreThanFoe:1583 · soulKinds:1585 · ownFirstTurn:1587 · battleWinsThisTurn:1589 · brokeShieldThisTurn:1591 · selfTapped:1593 · wonBattleThisTurn:1595 · selfEnteredThisTurn:1597 · attackedWithPower:1599 · subjectEnteredFree:1603 · enteredThisTurn:1605 · hasAura:1609 · olCrossed:1613 · underCount:1617 · opponentTurn:1619 · inExtraTurn:1621 · firstAttackOnMe:1623 · shieldsBrokenThisTurn:1625 · playedFreeThisTurn:1627 · enteredByRevolution:1631 · usedThisTurn:1633 · chosenMatches:1635 · selfEnteredByAlt:1639 · selfHyper:1641 · selfSealed:1643 · manaPutThisTurn:1645 · selfUntappedAtStart:1647 · firstTapThisTurn:1649

