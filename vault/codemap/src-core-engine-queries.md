---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2350行）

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
- L217 **export** fn `psychicBackDef`
- L228 fn `asSoul`
- L236 fn `withSouls`
- L256 fn `withSurvivors`
- L272 **export** fn `forbiddenDef`
- L296 **export** fn `isIgnored`
- L306 **export** fn `battleCards`
- L312 **export** fn `battleAndFields`
- L317 **export** fn `castleShields`
- L324 **export** fn `isFortified`
- L328 **export** fn `isCastleDef`
- L333 **export** fn `canSummonFromZone`
- L343 **export** fn `canChargeCard`
- L351 **export** fn `graveManaLocked`
- L357 **export** fn `zoneSummonSource`
- L377 fn `shieldCopyDef`
- L385 fn `hyperDef`
- L402 **export** fn `hyperizeCandidates`
- L420 **export** fn `manaHasAllCivs`
- L433 fn `payCivs`
- L444 fn `hasRace`
- L448 **export** fn `matchFilter`
- L458 **export** fn `matchTwinSpellSide`
- L467 fn `matchFilterImpl`
- L668 **export** fn `canTapAbility`
- L678 **export** fn `tapAbilitySources`
- L686 **export** fn `gearsOn`
- L691 **export** fn `matchFace`
- L717 **export** interface `ActiveStatic`
- L724 **export** fn `activeStatics`
- L728 fn `activeStaticsImpl`
- L751 **export** fn `abilitiesIgnored`
- L761 fn `faceUpShieldsIgnored`
- L765 fn `turnIgnored`
- L779 fn `permanentIgnores`
- L790 **export** fn `spellEffectsIgnored`
- L797 fn `namedIgnored`
- L806 **export** fn `cardLabel`
- L823 **export** fn `shieldTriggerIgnored`
- L840 **export** fn `shieldTriggerLocked`
- L848 fn `ownerMatches`
- L852 fn `appliesToCreature`
- L862 fn `mergeKeywords`
- L882 **export** fn `keywords`
- L886 fn `keywordsImpl`
- L914 **export** fn `withoutAttackLocks`
- L920 **export** fn `ignoresAttackLocks`
- L924 **export** fn `power`
- L930 fn `staticPower`
- L940 fn `powerImpl`
- L972 **export** fn `foeCutCandidates`
- L976 **export** fn `breakerCount`
- L997 fn `justDiving`
- L1004 **export** fn `isUntargetable`
- L1020 **export** fn `cannotBeAttacked`
- L1026 **export** fn `oncePerTurnCostMods`
- L1047 **export** fn `effectiveCost`
- L1055 fn `effectiveCostImpl`
- L1156 fn `civFloor`
- L1161 **export** fn `evolveCount`
- L1166 fn `bestEvolveTotal`
- L1173 **export** fn `tapDiscount`
- L1179 **export** fn `usesHyperEnergy`
- L1191 **export** fn `sasageruCandidates`
- L1203 **export** fn `minimalSacrifice`
- L1218 **export** fn `playLimitReached`
- L1233 **export** fn `isAura`
- L1238 **export** fn `gearEvolutionBases`
- L1242 **export** fn `isCrossGear`
- L1247 **export** fn `isGrCard`
- L1252 **export** fn `canCross`
- L1262 **export** fn `openDeckTop`
- L1267 **export** fn `cannotLeaveNow`
- L1278 **export** fn `cuteness`
- L1284 **export** fn `cannotLose`
- L1294 **export** fn `handProtected`
- L1299 **export** fn `forcedAttackers`
- L1305 **export** const `sharesGraveSpellCiv`
- L1313 **export** fn `entryBlocked`
- L1333 **export** fn `useBlocked`
- L1353 **export** fn `freeCross`
- L1358 **export** fn `crossCost`
- L1371 **export** fn `crossPayment`
- L1381 **export** fn `playRestriction`
- L1431 **export** fn `isSummoningSick`
- L1440 **export** fn `canAttackWith`
- L1444 fn `canAttackWithImpl`
- L1467 **export** fn `attackTargets`
- L1476 fn `attackTargetsImpl`
- L1539 **export** fn `blockersFor`
- L1573 fn `wantsPermanent`
- L1577 **export** fn `targetCandidates`
- L1609 **export** fn `faceUpShieldCards`
- L1613 **export** fn `countQuantity`
- L1655 **export** fn `evalCondition`
- L1939 fn `simpleSpec`
- L1944 **export** fn `multiEvolveSpec`
- L1949 **export** fn `evolveSourceCandidates`
- L1967 fn `slotsMatch`
- L1973 **export** fn `validEvolveSources`
- L1985 **export** fn `defaultEvolveSources`
- L2013 **export** fn `evolutionBases`
- L2035 fn `matchesEvolvesFrom`
- L2044 **export** fn `canBeEvolutionSource`
- L2058 **export** fn `choosePayment`
- L2066 **export** fn `untappedPaySources`
- L2074 **export** fn `manaNumber`
- L2080 **export** fn `payMana`
- L2136 fn `assignCivs`
- L2154 **export** fn `altCost`
- L2165 fn `altCostBase`
- L2192 **export** fn `altPayment`
- L2199 fn `spellUnpayable`
- L2203 **export** fn `altPlaysOf`
- L2220 **export** fn `altUsable`
- L2236 **export** fn `canPlayAlt`
- L2244 **export** fn `fushigiCandidates`
- L2248 **export** fn `canPlay`
- L2252 fn `canPlayImpl`
- L2273 **export** fn `untappedManaCount`
- L2278 **export** fn `resolvingSpells`
- L2285 **export** fn `handCards`
- L2292 **export** fn `zoneList`
- L2296 **export** fn `isIdle`
- L2300 **export** fn `instancesIn`
- L2305 **export** fn `swapOf`
- L2314 **export** fn `attackSwapCandidates`
- L2346 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1657 · and:1659 · or:1661 · compare:1663 · enteredRaceThisTurn:1670 · attackedThisTurn:1672 · linkedWith:1674 · extraTurnNow:1680 · selfIsEvolution:1682 · summonedThisTurn:1688 · otherBrokeThisTurn:1690 · castThisTurn:1692 · turnTally:1694 · chosenDistinctNames:1712 · didNot:1716 · leftBattleThisTurn:1718 · shieldLeftThisTurn:1720 · shieldBuriedThisTurn:1722 · gravePutThisTurn:1724 · enteredFreeThisTurn:1726 · nthAttackThisTurn:1728 · enteredNamedThisTurn:1730 · firstAttackThisTurn:1732 · crossed:1734 · entry:1738 · castByName:1747 · godLinked:1749 · shieldForce:1751 · selfPower:1755 · paidWithRace:1760 · hadUnderCost:1762 · godLinkCount:1764 · selfMatches:1766 · attackingPlayer:1768 · shieldAddedThisTurn:1770 · discardedThisTurn:1772 · destroyedThisTurn:1774 · attackingCreature:1777 · abareAttack:1779 · firstOwnDestroyed:1783 · selfAttacking:1785 · moreCivsThanFoe:1787 · civsInBattle:1791 · hostAlsoGear:1807 · otherEquipped:1811 · firstOfName:1813 · gearAttached:1815 · ownPowerLargest:1819 · underHas:1823 · chosenLostBattle:1825 · leftTapped:1827 · manaMoreThanFoe:1829 · soulKinds:1831 · chosenTotalCost:1833 · otherAwokeThisTurn:1835 · goingSecond:1837 · enteredLastOwnTurn:1839 · leftByFoeEffect:1841 · ownFirstTurn:1843 · sameNameCount:1845 · battleWinsThisTurn:1849 · brokeThisAttack:1851 · brokeShieldThisTurn:1853 · selfTapped:1855 · wonBattleThisTurn:1858 · selfEnteredThisTurn:1860 · attackedWithPower:1862 · subjectEnteredFree:1866 · enteredThisTurn:1871 · hasAura:1875 · olCrossed:1879 · underCount:1883 · opponentTurn:1885 · inExtraTurn:1887 · selfUnattackedThisTurn:1889 · firstAttackOnMe:1891 · shieldsBrokenThisTurn:1893 · playedFreeThisTurn:1895 · enteredByRevolution:1899 · usedThisTurn:1901 · chosenMatches:1903 · selfEnteredByAlt:1908 · selfHyper:1911 · selfHasWeapon:1913 · selfFirstTap:1915 · selfAttackCount:1916 · selfSealed:1921 · manaPutThisTurn:1923 · selfUntappedAtStart:1925 · firstTapThisTurn:1927

