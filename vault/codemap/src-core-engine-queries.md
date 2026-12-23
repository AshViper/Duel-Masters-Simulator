---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2303行）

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
- L656 **export** fn `canTapAbility`
- L666 **export** fn `tapAbilitySources`
- L674 **export** fn `gearsOn`
- L679 **export** fn `matchFace`
- L705 **export** interface `ActiveStatic`
- L712 **export** fn `activeStatics`
- L716 fn `activeStaticsImpl`
- L739 **export** fn `abilitiesIgnored`
- L749 fn `faceUpShieldsIgnored`
- L753 fn `turnIgnored`
- L767 fn `permanentIgnores`
- L778 **export** fn `spellEffectsIgnored`
- L785 fn `namedIgnored`
- L794 **export** fn `cardLabel`
- L811 **export** fn `shieldTriggerIgnored`
- L828 **export** fn `shieldTriggerLocked`
- L836 fn `ownerMatches`
- L840 fn `appliesToCreature`
- L850 fn `mergeKeywords`
- L869 **export** fn `keywords`
- L873 fn `keywordsImpl`
- L900 **export** fn `withoutAttackLocks`
- L906 **export** fn `ignoresAttackLocks`
- L910 **export** fn `power`
- L916 fn `staticPower`
- L926 fn `powerImpl`
- L952 **export** fn `foeCutCandidates`
- L956 **export** fn `breakerCount`
- L976 fn `justDiving`
- L983 **export** fn `isUntargetable`
- L999 **export** fn `cannotBeAttacked`
- L1005 **export** fn `oncePerTurnCostMods`
- L1026 **export** fn `effectiveCost`
- L1034 fn `effectiveCostImpl`
- L1131 fn `civFloor`
- L1136 **export** fn `evolveCount`
- L1141 fn `bestEvolveTotal`
- L1148 **export** fn `tapDiscount`
- L1154 **export** fn `usesHyperEnergy`
- L1166 **export** fn `sasageruCandidates`
- L1178 **export** fn `minimalSacrifice`
- L1193 **export** fn `playLimitReached`
- L1208 **export** fn `isAura`
- L1212 **export** fn `isCrossGear`
- L1217 **export** fn `isGrCard`
- L1222 **export** fn `canCross`
- L1232 **export** fn `openDeckTop`
- L1237 **export** fn `cannotLeaveNow`
- L1248 **export** fn `cuteness`
- L1254 **export** fn `cannotLose`
- L1264 **export** fn `handProtected`
- L1269 **export** fn `forcedAttackers`
- L1275 **export** const `sharesGraveSpellCiv`
- L1283 **export** fn `entryBlocked`
- L1303 **export** fn `useBlocked`
- L1323 **export** fn `freeCross`
- L1328 **export** fn `crossCost`
- L1341 **export** fn `crossPayment`
- L1351 **export** fn `playRestriction`
- L1400 **export** fn `isSummoningSick`
- L1409 **export** fn `canAttackWith`
- L1413 fn `canAttackWithImpl`
- L1436 **export** fn `attackTargets`
- L1445 fn `attackTargetsImpl`
- L1508 **export** fn `blockersFor`
- L1541 fn `wantsPermanent`
- L1545 **export** fn `targetCandidates`
- L1577 **export** fn `faceUpShieldCards`
- L1581 **export** fn `countQuantity`
- L1621 **export** fn `evalCondition`
- L1892 fn `simpleSpec`
- L1897 **export** fn `multiEvolveSpec`
- L1902 **export** fn `evolveSourceCandidates`
- L1920 fn `slotsMatch`
- L1926 **export** fn `validEvolveSources`
- L1938 **export** fn `defaultEvolveSources`
- L1966 **export** fn `evolutionBases`
- L1988 fn `matchesEvolvesFrom`
- L1997 **export** fn `canBeEvolutionSource`
- L2011 **export** fn `choosePayment`
- L2019 **export** fn `untappedPaySources`
- L2027 **export** fn `manaNumber`
- L2033 **export** fn `payMana`
- L2089 fn `assignCivs`
- L2107 **export** fn `altCost`
- L2118 fn `altCostBase`
- L2145 **export** fn `altPayment`
- L2152 fn `spellUnpayable`
- L2156 **export** fn `altPlaysOf`
- L2173 **export** fn `altUsable`
- L2189 **export** fn `canPlayAlt`
- L2197 **export** fn `fushigiCandidates`
- L2201 **export** fn `canPlay`
- L2205 fn `canPlayImpl`
- L2226 **export** fn `untappedManaCount`
- L2231 **export** fn `resolvingSpells`
- L2238 **export** fn `handCards`
- L2245 **export** fn `zoneList`
- L2249 **export** fn `isIdle`
- L2253 **export** fn `instancesIn`
- L2258 **export** fn `swapOf`
- L2267 **export** fn `attackSwapCandidates`
- L2299 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1623 · and:1625 · or:1627 · compare:1629 · enteredRaceThisTurn:1636 · attackedThisTurn:1638 · linkedWith:1640 · extraTurnNow:1646 · selfIsEvolution:1648 · summonedThisTurn:1654 · otherBrokeThisTurn:1656 · castThisTurn:1658 · turnTally:1660 · chosenDistinctNames:1678 · didNot:1682 · leftBattleThisTurn:1684 · shieldLeftThisTurn:1686 · gravePutThisTurn:1688 · enteredFreeThisTurn:1690 · nthAttackThisTurn:1692 · enteredNamedThisTurn:1694 · firstAttackThisTurn:1696 · crossed:1698 · entry:1702 · godLinked:1711 · shieldForce:1713 · selfPower:1717 · paidWithRace:1722 · hadUnderCost:1724 · godLinkCount:1726 · selfMatches:1728 · attackingPlayer:1730 · shieldAddedThisTurn:1732 · discardedThisTurn:1734 · destroyedThisTurn:1736 · attackingCreature:1738 · abareAttack:1740 · firstOwnDestroyed:1744 · selfAttacking:1746 · civsInBattle:1748 · hostAlsoGear:1760 · otherEquipped:1764 · firstOfName:1766 · gearAttached:1768 · ownPowerLargest:1772 · underHas:1776 · chosenLostBattle:1778 · leftTapped:1780 · manaMoreThanFoe:1782 · soulKinds:1784 · chosenTotalCost:1786 · otherAwokeThisTurn:1788 · goingSecond:1790 · enteredLastOwnTurn:1792 · leftByFoeEffect:1794 · ownFirstTurn:1796 · sameNameCount:1798 · battleWinsThisTurn:1802 · brokeThisAttack:1804 · brokeShieldThisTurn:1806 · selfTapped:1808 · wonBattleThisTurn:1811 · selfEnteredThisTurn:1813 · attackedWithPower:1815 · subjectEnteredFree:1819 · enteredThisTurn:1824 · hasAura:1828 · olCrossed:1832 · underCount:1836 · opponentTurn:1838 · inExtraTurn:1840 · selfUnattackedThisTurn:1842 · firstAttackOnMe:1844 · shieldsBrokenThisTurn:1846 · playedFreeThisTurn:1848 · enteredByRevolution:1852 · usedThisTurn:1854 · chosenMatches:1856 · selfEnteredByAlt:1861 · selfHyper:1864 · selfHasWeapon:1866 · selfFirstTap:1868 · selfAttackCount:1869 · selfSealed:1874 · manaPutThisTurn:1876 · selfUntappedAtStart:1878 · firstTapThisTurn:1880

