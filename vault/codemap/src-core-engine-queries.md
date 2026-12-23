---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2209行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L49 **export** fn `def`
- L93 fn `ownHas`
- L102 fn `turnGrants`
- L112 fn `baseDef`
- L139 fn `creatureIfMet`
- L151 fn `asTamaseed`
- L159 fn `withGodLinks`
- L180 **export** fn `godLinkKinds`
- L187 **export** fn `psychicBackDef`
- L198 fn `asSoul`
- L206 fn `withSouls`
- L226 fn `withSurvivors`
- L242 **export** fn `forbiddenDef`
- L266 **export** fn `isIgnored`
- L276 **export** fn `battleCards`
- L282 **export** fn `battleAndFields`
- L287 **export** fn `castleShields`
- L294 **export** fn `isFortified`
- L298 **export** fn `isCastleDef`
- L303 **export** fn `canSummonFromZone`
- L313 **export** fn `canChargeCard`
- L321 **export** fn `graveManaLocked`
- L327 **export** fn `zoneSummonSource`
- L347 fn `shieldCopyDef`
- L355 fn `hyperDef`
- L372 **export** fn `hyperizeCandidates`
- L390 **export** fn `manaHasAllCivs`
- L403 fn `payCivs`
- L410 fn `hasRace`
- L414 **export** fn `matchFilter`
- L424 **export** fn `matchTwinSpellSide`
- L433 fn `matchFilterImpl`
- L613 **export** fn `canTapAbility`
- L623 **export** fn `tapAbilitySources`
- L631 **export** fn `gearsOn`
- L636 **export** fn `matchFace`
- L662 **export** interface `ActiveStatic`
- L669 **export** fn `activeStatics`
- L673 fn `activeStaticsImpl`
- L696 **export** fn `abilitiesIgnored`
- L706 fn `faceUpShieldsIgnored`
- L710 fn `turnIgnored`
- L724 fn `permanentIgnores`
- L735 **export** fn `spellEffectsIgnored`
- L742 fn `namedIgnored`
- L751 **export** fn `cardLabel`
- L768 **export** fn `shieldTriggerIgnored`
- L785 **export** fn `shieldTriggerLocked`
- L793 fn `ownerMatches`
- L797 fn `appliesToCreature`
- L807 fn `mergeKeywords`
- L826 **export** fn `keywords`
- L830 fn `keywordsImpl`
- L857 **export** fn `withoutAttackLocks`
- L863 **export** fn `ignoresAttackLocks`
- L867 **export** fn `power`
- L871 fn `powerImpl`
- L894 **export** fn `foeCutCandidates`
- L898 **export** fn `breakerCount`
- L918 fn `justDiving`
- L925 **export** fn `isUntargetable`
- L940 **export** fn `cannotBeAttacked`
- L946 **export** fn `oncePerTurnCostMods`
- L967 **export** fn `effectiveCost`
- L975 fn `effectiveCostImpl`
- L1072 fn `civFloor`
- L1077 **export** fn `evolveCount`
- L1082 fn `bestEvolveTotal`
- L1089 **export** fn `tapDiscount`
- L1095 **export** fn `usesHyperEnergy`
- L1107 **export** fn `sasageruCandidates`
- L1119 **export** fn `minimalSacrifice`
- L1134 **export** fn `playLimitReached`
- L1149 **export** fn `isAura`
- L1153 **export** fn `isCrossGear`
- L1158 **export** fn `isGrCard`
- L1163 **export** fn `canCross`
- L1173 **export** fn `cannotLeaveNow`
- L1184 **export** fn `cannotLose`
- L1194 **export** fn `handProtected`
- L1199 **export** fn `forcedAttackers`
- L1205 **export** fn `entryBlocked`
- L1223 **export** fn `useBlocked`
- L1243 **export** fn `freeCross`
- L1248 **export** fn `crossCost`
- L1260 **export** fn `crossPayment`
- L1270 **export** fn `playRestriction`
- L1317 **export** fn `isSummoningSick`
- L1326 **export** fn `canAttackWith`
- L1330 fn `canAttackWithImpl`
- L1353 **export** fn `attackTargets`
- L1362 fn `attackTargetsImpl`
- L1425 **export** fn `blockersFor`
- L1457 fn `wantsPermanent`
- L1461 **export** fn `targetCandidates`
- L1493 **export** fn `faceUpShieldCards`
- L1497 **export** fn `countQuantity`
- L1536 **export** fn `evalCondition`
- L1799 fn `simpleSpec`
- L1804 **export** fn `multiEvolveSpec`
- L1809 **export** fn `evolveSourceCandidates`
- L1827 fn `slotsMatch`
- L1833 **export** fn `validEvolveSources`
- L1845 **export** fn `defaultEvolveSources`
- L1873 **export** fn `evolutionBases`
- L1895 fn `matchesEvolvesFrom`
- L1904 **export** fn `canBeEvolutionSource`
- L1918 **export** fn `choosePayment`
- L1926 **export** fn `untappedPaySources`
- L1934 **export** fn `manaNumber`
- L1940 **export** fn `payMana`
- L1995 fn `assignCivs`
- L2013 **export** fn `altCost`
- L2024 fn `altCostBase`
- L2051 **export** fn `altPayment`
- L2058 fn `spellUnpayable`
- L2062 **export** fn `altPlaysOf`
- L2079 **export** fn `altUsable`
- L2095 **export** fn `canPlayAlt`
- L2103 **export** fn `fushigiCandidates`
- L2107 **export** fn `canPlay`
- L2111 fn `canPlayImpl`
- L2132 **export** fn `untappedManaCount`
- L2137 **export** fn `resolvingSpells`
- L2144 **export** fn `handCards`
- L2151 **export** fn `zoneList`
- L2155 **export** fn `isIdle`
- L2159 **export** fn `instancesIn`
- L2164 **export** fn `swapOf`
- L2173 **export** fn `attackSwapCandidates`
- L2205 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1538 · and:1540 · or:1542 · compare:1544 · attackedThisTurn:1549 · linkedWith:1551 · extraTurnNow:1557 · selfIsEvolution:1559 · summonedThisTurn:1565 · otherBrokeThisTurn:1567 · castThisTurn:1569 · turnTally:1571 · chosenDistinctNames:1589 · didNot:1593 · leftBattleThisTurn:1595 · shieldLeftThisTurn:1597 · gravePutThisTurn:1599 · enteredFreeThisTurn:1601 · nthAttackThisTurn:1603 · enteredNamedThisTurn:1605 · firstAttackThisTurn:1607 · crossed:1609 · entry:1613 · godLinked:1622 · shieldForce:1624 · selfPower:1628 · paidWithRace:1633 · hadUnderCost:1635 · godLinkCount:1637 · selfMatches:1639 · attackingPlayer:1641 · shieldAddedThisTurn:1643 · discardedThisTurn:1645 · destroyedThisTurn:1647 · attackingCreature:1649 · abareAttack:1651 · firstOwnDestroyed:1655 · selfAttacking:1657 · civsInBattle:1659 · hostAlsoGear:1671 · otherEquipped:1675 · firstOfName:1677 · gearAttached:1679 · ownPowerLargest:1683 · underHas:1687 · chosenLostBattle:1689 · leftTapped:1691 · manaMoreThanFoe:1693 · soulKinds:1695 · chosenTotalCost:1697 · otherAwokeThisTurn:1699 · goingSecond:1701 · enteredLastOwnTurn:1703 · leftByFoeEffect:1705 · ownFirstTurn:1707 · sameNameCount:1709 · battleWinsThisTurn:1713 · brokeThisAttack:1715 · brokeShieldThisTurn:1717 · selfTapped:1719 · wonBattleThisTurn:1722 · selfEnteredThisTurn:1724 · attackedWithPower:1726 · subjectEnteredFree:1730 · enteredThisTurn:1732 · hasAura:1736 · olCrossed:1740 · underCount:1744 · opponentTurn:1746 · inExtraTurn:1748 · selfUnattackedThisTurn:1750 · firstAttackOnMe:1752 · shieldsBrokenThisTurn:1754 · playedFreeThisTurn:1756 · enteredByRevolution:1760 · usedThisTurn:1762 · chosenMatches:1764 · selfEnteredByAlt:1768 · selfHyper:1771 · selfHasWeapon:1773 · selfFirstTap:1775 · selfAttackCount:1776 · selfSealed:1781 · manaPutThisTurn:1783 · selfUntappedAtStart:1785 · firstTapThisTurn:1787

