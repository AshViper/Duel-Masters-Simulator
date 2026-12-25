---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/queries.ts（2385行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L123 fn `ownHas`
- L132 fn `turnGrants`
- L142 fn `baseDef`
- L169 fn `creatureIfMet`
- L181 fn `asTamaseed`
- L189 fn `withGodLinks`
- L210 **export** fn `godLinkKinds`
- L217 **export** fn `kingDef`
- L228 **export** fn `psychicBackDef`
- L239 fn `asSoul`
- L247 fn `withSouls`
- L267 fn `withSurvivors`
- L283 **export** fn `forbiddenDef`
- L304 **export** fn `backFace`
- L312 **export** fn `facesNamed`
- L320 **export** fn `isIgnored`
- L330 **export** fn `battleCards`
- L336 **export** fn `battleAndFields`
- L341 **export** fn `castleShields`
- L348 **export** fn `isFortified`
- L352 **export** fn `isCastleDef`
- L357 **export** fn `canSummonFromZone`
- L367 **export** fn `canChargeCard`
- L375 **export** fn `graveManaLocked`
- L381 **export** fn `zoneSummonSource`
- L401 fn `shieldCopyDef`
- L409 fn `hyperDef`
- L426 **export** fn `hyperizeCandidates`
- L444 **export** fn `manaHasAllCivs`
- L457 fn `payCivs`
- L468 fn `hasRace`
- L472 **export** fn `matchFilter`
- L482 **export** fn `matchTwinSpellSide`
- L491 fn `matchFilterImpl`
- L699 **export** fn `canTapAbility`
- L709 **export** fn `tapAbilitySources`
- L717 **export** fn `gearsOn`
- L722 **export** fn `matchFace`
- L748 **export** interface `ActiveStatic`
- L755 **export** fn `activeStatics`
- L759 fn `activeStaticsImpl`
- L782 **export** fn `abilitiesIgnored`
- L792 fn `faceUpShieldsIgnored`
- L796 fn `turnIgnored`
- L810 fn `permanentIgnores`
- L821 **export** fn `spellEffectsIgnored`
- L828 fn `namedIgnored`
- L837 **export** fn `cardLabel`
- L854 **export** fn `shieldTriggerIgnored`
- L871 **export** fn `shieldTriggerLocked`
- L879 fn `ownerMatches`
- L883 fn `appliesToCreature`
- L893 fn `mergeKeywords`
- L913 **export** fn `keywords`
- L917 fn `keywordsImpl`
- L945 **export** fn `withoutAttackLocks`
- L951 **export** fn `ignoresAttackLocks`
- L955 **export** fn `power`
- L961 fn `staticPower`
- L971 fn `powerImpl`
- L1003 **export** fn `foeCutCandidates`
- L1007 **export** fn `breakerCount`
- L1028 fn `justDiving`
- L1035 **export** fn `isUntargetable`
- L1051 **export** fn `cannotBeAttacked`
- L1057 **export** fn `oncePerTurnCostMods`
- L1078 **export** fn `effectiveCost`
- L1086 fn `effectiveCostImpl`
- L1187 fn `civFloor`
- L1192 **export** fn `evolveCount`
- L1197 fn `bestEvolveTotal`
- L1204 **export** fn `tapDiscount`
- L1210 **export** fn `usesHyperEnergy`
- L1222 **export** fn `sasageruCandidates`
- L1234 **export** fn `minimalSacrifice`
- L1249 **export** fn `playLimitReached`
- L1264 **export** fn `isAura`
- L1269 **export** fn `gearEvolutionBases`
- L1273 **export** fn `isCrossGear`
- L1278 **export** fn `isGrCard`
- L1283 **export** fn `canCross`
- L1293 **export** fn `openDeckTop`
- L1298 **export** fn `cannotLeaveNow`
- L1309 **export** fn `cuteness`
- L1315 **export** fn `cannotLose`
- L1325 **export** fn `handProtected`
- L1330 **export** fn `forcedAttackers`
- L1336 **export** const `sharesGraveSpellCiv`
- L1344 **export** fn `entryBlocked`
- L1364 **export** fn `useBlocked`
- L1384 **export** fn `freeCross`
- L1389 **export** fn `crossCost`
- L1402 **export** fn `crossPayment`
- L1412 **export** fn `playRestriction`
- L1464 **export** fn `isSummoningSick`
- L1473 **export** fn `canAttackWith`
- L1477 fn `canAttackWithImpl`
- L1500 **export** fn `attackTargets`
- L1509 fn `attackTargetsImpl`
- L1572 **export** fn `blockersFor`
- L1606 fn `wantsPermanent`
- L1610 **export** fn `targetCandidates`
- L1642 **export** fn `faceUpShieldCards`
- L1646 **export** fn `countQuantity`
- L1688 **export** fn `evalCondition`
- L1974 fn `simpleSpec`
- L1979 **export** fn `multiEvolveSpec`
- L1984 **export** fn `evolveSourceCandidates`
- L2002 fn `slotsMatch`
- L2008 **export** fn `validEvolveSources`
- L2020 **export** fn `defaultEvolveSources`
- L2048 **export** fn `evolutionBases`
- L2070 fn `matchesEvolvesFrom`
- L2079 **export** fn `canBeEvolutionSource`
- L2093 **export** fn `choosePayment`
- L2101 **export** fn `untappedPaySources`
- L2109 **export** fn `manaNumber`
- L2115 **export** fn `payMana`
- L2171 fn `assignCivs`
- L2189 **export** fn `altCost`
- L2200 fn `altCostBase`
- L2227 **export** fn `altPayment`
- L2234 fn `spellUnpayable`
- L2238 **export** fn `altPlaysOf`
- L2255 **export** fn `altUsable`
- L2271 **export** fn `canPlayAlt`
- L2279 **export** fn `fushigiCandidates`
- L2283 **export** fn `canPlay`
- L2287 fn `canPlayImpl`
- L2308 **export** fn `untappedManaCount`
- L2313 **export** fn `resolvingSpells`
- L2320 **export** fn `handCards`
- L2327 **export** fn `zoneList`
- L2331 **export** fn `isIdle`
- L2335 **export** fn `instancesIn`
- L2340 **export** fn `swapOf`
- L2349 **export** fn `attackSwapCandidates`
- L2381 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1690 · and:1692 · or:1694 · compare:1696 · enteredRaceThisTurn:1703 · attackedThisTurn:1705 · linkedWith:1707 · extraTurnNow:1713 · selfIsEvolution:1715 · summonedThisTurn:1721 · otherBrokeThisTurn:1723 · castThisTurn:1725 · turnTally:1727 · chosenDistinctNames:1745 · didNot:1749 · leftBattleThisTurn:1751 · shieldLeftThisTurn:1753 · shieldBuriedThisTurn:1755 · gravePutThisTurn:1757 · enteredFreeThisTurn:1759 · nthAttackThisTurn:1761 · enteredNamedThisTurn:1763 · firstAttackThisTurn:1765 · crossed:1767 · entry:1771 · castByName:1780 · godLinked:1782 · shieldForce:1784 · selfPower:1788 · paidWithRace:1793 · hadUnderCost:1795 · godLinkCount:1797 · selfMatches:1799 · attackingPlayer:1801 · shieldAddedThisTurn:1803 · discardedThisTurn:1805 · destroyedThisTurn:1807 · attackingCreature:1810 · abareAttack:1812 · firstOwnDestroyed:1816 · selfAttacking:1818 · moreCivsThanFoe:1820 · civsInBattle:1824 · hostAlsoGear:1840 · otherEquipped:1844 · firstOfName:1846 · gearAttached:1848 · ownPowerLargest:1852 · underHas:1856 · chosenLostBattle:1858 · leftTapped:1860 · manaMoreThanFoe:1862 · soulKinds:1864 · chosenTotalCost:1866 · otherAwokeThisTurn:1868 · goingSecond:1870 · enteredLastOwnTurn:1872 · leftByFoeEffect:1874 · ownFirstTurn:1876 · sameNameCount:1878 · battleWinsThisTurn:1882 · brokeThisAttack:1884 · brokeShieldThisTurn:1886 · manaLeftThisTurn:1888 · selfTapped:1890 · wonBattleThisTurn:1893 · selfEnteredThisTurn:1895 · attackedWithPower:1897 · subjectEnteredFree:1901 · enteredThisTurn:1906 · hasAura:1910 · olCrossed:1914 · underCount:1918 · opponentTurn:1920 · inExtraTurn:1922 · selfUnattackedThisTurn:1924 · firstAttackOnMe:1926 · shieldsBrokenThisTurn:1928 · playedFreeThisTurn:1930 · enteredByRevolution:1934 · usedThisTurn:1936 · chosenMatches:1938 · selfEnteredByAlt:1943 · selfHyper:1946 · selfHasWeapon:1948 · selfFirstTap:1950 · selfAttackCount:1951 · selfSealed:1956 · manaPutThisTurn:1958 · selfUntappedAtStart:1960 · firstTapThisTurn:1962

