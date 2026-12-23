---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2324行）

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
- L659 **export** fn `canTapAbility`
- L669 **export** fn `tapAbilitySources`
- L677 **export** fn `gearsOn`
- L682 **export** fn `matchFace`
- L708 **export** interface `ActiveStatic`
- L715 **export** fn `activeStatics`
- L719 fn `activeStaticsImpl`
- L742 **export** fn `abilitiesIgnored`
- L752 fn `faceUpShieldsIgnored`
- L756 fn `turnIgnored`
- L770 fn `permanentIgnores`
- L781 **export** fn `spellEffectsIgnored`
- L788 fn `namedIgnored`
- L797 **export** fn `cardLabel`
- L814 **export** fn `shieldTriggerIgnored`
- L831 **export** fn `shieldTriggerLocked`
- L839 fn `ownerMatches`
- L843 fn `appliesToCreature`
- L853 fn `mergeKeywords`
- L873 **export** fn `keywords`
- L877 fn `keywordsImpl`
- L905 **export** fn `withoutAttackLocks`
- L911 **export** fn `ignoresAttackLocks`
- L915 **export** fn `power`
- L921 fn `staticPower`
- L931 fn `powerImpl`
- L958 **export** fn `foeCutCandidates`
- L962 **export** fn `breakerCount`
- L983 fn `justDiving`
- L990 **export** fn `isUntargetable`
- L1006 **export** fn `cannotBeAttacked`
- L1012 **export** fn `oncePerTurnCostMods`
- L1033 **export** fn `effectiveCost`
- L1041 fn `effectiveCostImpl`
- L1141 fn `civFloor`
- L1146 **export** fn `evolveCount`
- L1151 fn `bestEvolveTotal`
- L1158 **export** fn `tapDiscount`
- L1164 **export** fn `usesHyperEnergy`
- L1176 **export** fn `sasageruCandidates`
- L1188 **export** fn `minimalSacrifice`
- L1203 **export** fn `playLimitReached`
- L1218 **export** fn `isAura`
- L1223 **export** fn `gearEvolutionBases`
- L1227 **export** fn `isCrossGear`
- L1232 **export** fn `isGrCard`
- L1237 **export** fn `canCross`
- L1247 **export** fn `openDeckTop`
- L1252 **export** fn `cannotLeaveNow`
- L1263 **export** fn `cuteness`
- L1269 **export** fn `cannotLose`
- L1279 **export** fn `handProtected`
- L1284 **export** fn `forcedAttackers`
- L1290 **export** const `sharesGraveSpellCiv`
- L1298 **export** fn `entryBlocked`
- L1318 **export** fn `useBlocked`
- L1338 **export** fn `freeCross`
- L1343 **export** fn `crossCost`
- L1356 **export** fn `crossPayment`
- L1366 **export** fn `playRestriction`
- L1416 **export** fn `isSummoningSick`
- L1425 **export** fn `canAttackWith`
- L1429 fn `canAttackWithImpl`
- L1452 **export** fn `attackTargets`
- L1461 fn `attackTargetsImpl`
- L1524 **export** fn `blockersFor`
- L1557 fn `wantsPermanent`
- L1561 **export** fn `targetCandidates`
- L1593 **export** fn `faceUpShieldCards`
- L1597 **export** fn `countQuantity`
- L1639 **export** fn `evalCondition`
- L1913 fn `simpleSpec`
- L1918 **export** fn `multiEvolveSpec`
- L1923 **export** fn `evolveSourceCandidates`
- L1941 fn `slotsMatch`
- L1947 **export** fn `validEvolveSources`
- L1959 **export** fn `defaultEvolveSources`
- L1987 **export** fn `evolutionBases`
- L2009 fn `matchesEvolvesFrom`
- L2018 **export** fn `canBeEvolutionSource`
- L2032 **export** fn `choosePayment`
- L2040 **export** fn `untappedPaySources`
- L2048 **export** fn `manaNumber`
- L2054 **export** fn `payMana`
- L2110 fn `assignCivs`
- L2128 **export** fn `altCost`
- L2139 fn `altCostBase`
- L2166 **export** fn `altPayment`
- L2173 fn `spellUnpayable`
- L2177 **export** fn `altPlaysOf`
- L2194 **export** fn `altUsable`
- L2210 **export** fn `canPlayAlt`
- L2218 **export** fn `fushigiCandidates`
- L2222 **export** fn `canPlay`
- L2226 fn `canPlayImpl`
- L2247 **export** fn `untappedManaCount`
- L2252 **export** fn `resolvingSpells`
- L2259 **export** fn `handCards`
- L2266 **export** fn `zoneList`
- L2270 **export** fn `isIdle`
- L2274 **export** fn `instancesIn`
- L2279 **export** fn `swapOf`
- L2288 **export** fn `attackSwapCandidates`
- L2320 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1641 · and:1643 · or:1645 · compare:1647 · enteredRaceThisTurn:1654 · attackedThisTurn:1656 · linkedWith:1658 · extraTurnNow:1664 · selfIsEvolution:1666 · summonedThisTurn:1672 · otherBrokeThisTurn:1674 · castThisTurn:1676 · turnTally:1678 · chosenDistinctNames:1696 · didNot:1700 · leftBattleThisTurn:1702 · shieldLeftThisTurn:1704 · gravePutThisTurn:1706 · enteredFreeThisTurn:1708 · nthAttackThisTurn:1710 · enteredNamedThisTurn:1712 · firstAttackThisTurn:1714 · crossed:1716 · entry:1720 · castByName:1729 · godLinked:1731 · shieldForce:1733 · selfPower:1737 · paidWithRace:1742 · hadUnderCost:1744 · godLinkCount:1746 · selfMatches:1748 · attackingPlayer:1750 · shieldAddedThisTurn:1752 · discardedThisTurn:1754 · destroyedThisTurn:1756 · attackingCreature:1759 · abareAttack:1761 · firstOwnDestroyed:1765 · selfAttacking:1767 · civsInBattle:1769 · hostAlsoGear:1781 · otherEquipped:1785 · firstOfName:1787 · gearAttached:1789 · ownPowerLargest:1793 · underHas:1797 · chosenLostBattle:1799 · leftTapped:1801 · manaMoreThanFoe:1803 · soulKinds:1805 · chosenTotalCost:1807 · otherAwokeThisTurn:1809 · goingSecond:1811 · enteredLastOwnTurn:1813 · leftByFoeEffect:1815 · ownFirstTurn:1817 · sameNameCount:1819 · battleWinsThisTurn:1823 · brokeThisAttack:1825 · brokeShieldThisTurn:1827 · selfTapped:1829 · wonBattleThisTurn:1832 · selfEnteredThisTurn:1834 · attackedWithPower:1836 · subjectEnteredFree:1840 · enteredThisTurn:1845 · hasAura:1849 · olCrossed:1853 · underCount:1857 · opponentTurn:1859 · inExtraTurn:1861 · selfUnattackedThisTurn:1863 · firstAttackOnMe:1865 · shieldsBrokenThisTurn:1867 · playedFreeThisTurn:1869 · enteredByRevolution:1873 · usedThisTurn:1875 · chosenMatches:1877 · selfEnteredByAlt:1882 · selfHyper:1885 · selfHasWeapon:1887 · selfFirstTap:1889 · selfAttackCount:1890 · selfSealed:1895 · manaPutThisTurn:1897 · selfUntappedAtStart:1899 · firstTapThisTurn:1901

