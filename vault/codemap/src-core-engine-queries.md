---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2289行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L652 **export** fn `canTapAbility`
- L662 **export** fn `tapAbilitySources`
- L670 **export** fn `gearsOn`
- L675 **export** fn `matchFace`
- L701 **export** interface `ActiveStatic`
- L708 **export** fn `activeStatics`
- L712 fn `activeStaticsImpl`
- L735 **export** fn `abilitiesIgnored`
- L745 fn `faceUpShieldsIgnored`
- L749 fn `turnIgnored`
- L763 fn `permanentIgnores`
- L774 **export** fn `spellEffectsIgnored`
- L781 fn `namedIgnored`
- L790 **export** fn `cardLabel`
- L807 **export** fn `shieldTriggerIgnored`
- L824 **export** fn `shieldTriggerLocked`
- L832 fn `ownerMatches`
- L836 fn `appliesToCreature`
- L846 fn `mergeKeywords`
- L865 **export** fn `keywords`
- L869 fn `keywordsImpl`
- L896 **export** fn `withoutAttackLocks`
- L902 **export** fn `ignoresAttackLocks`
- L906 **export** fn `power`
- L912 fn `staticPower`
- L922 fn `powerImpl`
- L948 **export** fn `foeCutCandidates`
- L952 **export** fn `breakerCount`
- L972 fn `justDiving`
- L979 **export** fn `isUntargetable`
- L995 **export** fn `cannotBeAttacked`
- L1001 **export** fn `oncePerTurnCostMods`
- L1022 **export** fn `effectiveCost`
- L1030 fn `effectiveCostImpl`
- L1127 fn `civFloor`
- L1132 **export** fn `evolveCount`
- L1137 fn `bestEvolveTotal`
- L1144 **export** fn `tapDiscount`
- L1150 **export** fn `usesHyperEnergy`
- L1162 **export** fn `sasageruCandidates`
- L1174 **export** fn `minimalSacrifice`
- L1189 **export** fn `playLimitReached`
- L1204 **export** fn `isAura`
- L1208 **export** fn `isCrossGear`
- L1213 **export** fn `isGrCard`
- L1218 **export** fn `canCross`
- L1228 **export** fn `openDeckTop`
- L1233 **export** fn `cannotLeaveNow`
- L1244 **export** fn `cannotLose`
- L1254 **export** fn `handProtected`
- L1259 **export** fn `forcedAttackers`
- L1265 **export** const `sharesGraveSpellCiv`
- L1273 **export** fn `entryBlocked`
- L1293 **export** fn `useBlocked`
- L1313 **export** fn `freeCross`
- L1318 **export** fn `crossCost`
- L1331 **export** fn `crossPayment`
- L1341 **export** fn `playRestriction`
- L1390 **export** fn `isSummoningSick`
- L1399 **export** fn `canAttackWith`
- L1403 fn `canAttackWithImpl`
- L1426 **export** fn `attackTargets`
- L1435 fn `attackTargetsImpl`
- L1498 **export** fn `blockersFor`
- L1530 fn `wantsPermanent`
- L1534 **export** fn `targetCandidates`
- L1566 **export** fn `faceUpShieldCards`
- L1570 **export** fn `countQuantity`
- L1610 **export** fn `evalCondition`
- L1878 fn `simpleSpec`
- L1883 **export** fn `multiEvolveSpec`
- L1888 **export** fn `evolveSourceCandidates`
- L1906 fn `slotsMatch`
- L1912 **export** fn `validEvolveSources`
- L1924 **export** fn `defaultEvolveSources`
- L1952 **export** fn `evolutionBases`
- L1974 fn `matchesEvolvesFrom`
- L1983 **export** fn `canBeEvolutionSource`
- L1997 **export** fn `choosePayment`
- L2005 **export** fn `untappedPaySources`
- L2013 **export** fn `manaNumber`
- L2019 **export** fn `payMana`
- L2075 fn `assignCivs`
- L2093 **export** fn `altCost`
- L2104 fn `altCostBase`
- L2131 **export** fn `altPayment`
- L2138 fn `spellUnpayable`
- L2142 **export** fn `altPlaysOf`
- L2159 **export** fn `altUsable`
- L2175 **export** fn `canPlayAlt`
- L2183 **export** fn `fushigiCandidates`
- L2187 **export** fn `canPlay`
- L2191 fn `canPlayImpl`
- L2212 **export** fn `untappedManaCount`
- L2217 **export** fn `resolvingSpells`
- L2224 **export** fn `handCards`
- L2231 **export** fn `zoneList`
- L2235 **export** fn `isIdle`
- L2239 **export** fn `instancesIn`
- L2244 **export** fn `swapOf`
- L2253 **export** fn `attackSwapCandidates`
- L2285 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1612 · and:1614 · or:1616 · compare:1618 · attackedThisTurn:1625 · linkedWith:1627 · extraTurnNow:1633 · selfIsEvolution:1635 · summonedThisTurn:1641 · otherBrokeThisTurn:1643 · castThisTurn:1645 · turnTally:1647 · chosenDistinctNames:1665 · didNot:1669 · leftBattleThisTurn:1671 · shieldLeftThisTurn:1673 · gravePutThisTurn:1675 · enteredFreeThisTurn:1677 · nthAttackThisTurn:1679 · enteredNamedThisTurn:1681 · firstAttackThisTurn:1683 · crossed:1685 · entry:1689 · godLinked:1698 · shieldForce:1700 · selfPower:1704 · paidWithRace:1709 · hadUnderCost:1711 · godLinkCount:1713 · selfMatches:1715 · attackingPlayer:1717 · shieldAddedThisTurn:1719 · discardedThisTurn:1721 · destroyedThisTurn:1723 · attackingCreature:1725 · abareAttack:1727 · firstOwnDestroyed:1731 · selfAttacking:1733 · civsInBattle:1735 · hostAlsoGear:1747 · otherEquipped:1751 · firstOfName:1753 · gearAttached:1755 · ownPowerLargest:1759 · underHas:1763 · chosenLostBattle:1765 · leftTapped:1767 · manaMoreThanFoe:1769 · soulKinds:1771 · chosenTotalCost:1773 · otherAwokeThisTurn:1775 · goingSecond:1777 · enteredLastOwnTurn:1779 · leftByFoeEffect:1781 · ownFirstTurn:1783 · sameNameCount:1785 · battleWinsThisTurn:1789 · brokeThisAttack:1791 · brokeShieldThisTurn:1793 · selfTapped:1795 · wonBattleThisTurn:1798 · selfEnteredThisTurn:1800 · attackedWithPower:1802 · subjectEnteredFree:1806 · enteredThisTurn:1811 · hasAura:1815 · olCrossed:1819 · underCount:1823 · opponentTurn:1825 · inExtraTurn:1827 · selfUnattackedThisTurn:1829 · firstAttackOnMe:1831 · shieldsBrokenThisTurn:1833 · playedFreeThisTurn:1835 · enteredByRevolution:1839 · usedThisTurn:1841 · chosenMatches:1843 · selfEnteredByAlt:1847 · selfHyper:1850 · selfHasWeapon:1852 · selfFirstTap:1854 · selfAttackCount:1855 · selfSealed:1860 · manaPutThisTurn:1862 · selfUntappedAtStart:1864 · firstTapThisTurn:1866

