---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2384行）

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
- L698 **export** fn `canTapAbility`
- L708 **export** fn `tapAbilitySources`
- L716 **export** fn `gearsOn`
- L721 **export** fn `matchFace`
- L747 **export** interface `ActiveStatic`
- L754 **export** fn `activeStatics`
- L758 fn `activeStaticsImpl`
- L781 **export** fn `abilitiesIgnored`
- L791 fn `faceUpShieldsIgnored`
- L795 fn `turnIgnored`
- L809 fn `permanentIgnores`
- L820 **export** fn `spellEffectsIgnored`
- L827 fn `namedIgnored`
- L836 **export** fn `cardLabel`
- L853 **export** fn `shieldTriggerIgnored`
- L870 **export** fn `shieldTriggerLocked`
- L878 fn `ownerMatches`
- L882 fn `appliesToCreature`
- L892 fn `mergeKeywords`
- L912 **export** fn `keywords`
- L916 fn `keywordsImpl`
- L944 **export** fn `withoutAttackLocks`
- L950 **export** fn `ignoresAttackLocks`
- L954 **export** fn `power`
- L960 fn `staticPower`
- L970 fn `powerImpl`
- L1002 **export** fn `foeCutCandidates`
- L1006 **export** fn `breakerCount`
- L1027 fn `justDiving`
- L1034 **export** fn `isUntargetable`
- L1050 **export** fn `cannotBeAttacked`
- L1056 **export** fn `oncePerTurnCostMods`
- L1077 **export** fn `effectiveCost`
- L1085 fn `effectiveCostImpl`
- L1186 fn `civFloor`
- L1191 **export** fn `evolveCount`
- L1196 fn `bestEvolveTotal`
- L1203 **export** fn `tapDiscount`
- L1209 **export** fn `usesHyperEnergy`
- L1221 **export** fn `sasageruCandidates`
- L1233 **export** fn `minimalSacrifice`
- L1248 **export** fn `playLimitReached`
- L1263 **export** fn `isAura`
- L1268 **export** fn `gearEvolutionBases`
- L1272 **export** fn `isCrossGear`
- L1277 **export** fn `isGrCard`
- L1282 **export** fn `canCross`
- L1292 **export** fn `openDeckTop`
- L1297 **export** fn `cannotLeaveNow`
- L1308 **export** fn `cuteness`
- L1314 **export** fn `cannotLose`
- L1324 **export** fn `handProtected`
- L1329 **export** fn `forcedAttackers`
- L1335 **export** const `sharesGraveSpellCiv`
- L1343 **export** fn `entryBlocked`
- L1363 **export** fn `useBlocked`
- L1383 **export** fn `freeCross`
- L1388 **export** fn `crossCost`
- L1401 **export** fn `crossPayment`
- L1411 **export** fn `playRestriction`
- L1463 **export** fn `isSummoningSick`
- L1472 **export** fn `canAttackWith`
- L1476 fn `canAttackWithImpl`
- L1499 **export** fn `attackTargets`
- L1508 fn `attackTargetsImpl`
- L1571 **export** fn `blockersFor`
- L1605 fn `wantsPermanent`
- L1609 **export** fn `targetCandidates`
- L1641 **export** fn `faceUpShieldCards`
- L1645 **export** fn `countQuantity`
- L1687 **export** fn `evalCondition`
- L1973 fn `simpleSpec`
- L1978 **export** fn `multiEvolveSpec`
- L1983 **export** fn `evolveSourceCandidates`
- L2001 fn `slotsMatch`
- L2007 **export** fn `validEvolveSources`
- L2019 **export** fn `defaultEvolveSources`
- L2047 **export** fn `evolutionBases`
- L2069 fn `matchesEvolvesFrom`
- L2078 **export** fn `canBeEvolutionSource`
- L2092 **export** fn `choosePayment`
- L2100 **export** fn `untappedPaySources`
- L2108 **export** fn `manaNumber`
- L2114 **export** fn `payMana`
- L2170 fn `assignCivs`
- L2188 **export** fn `altCost`
- L2199 fn `altCostBase`
- L2226 **export** fn `altPayment`
- L2233 fn `spellUnpayable`
- L2237 **export** fn `altPlaysOf`
- L2254 **export** fn `altUsable`
- L2270 **export** fn `canPlayAlt`
- L2278 **export** fn `fushigiCandidates`
- L2282 **export** fn `canPlay`
- L2286 fn `canPlayImpl`
- L2307 **export** fn `untappedManaCount`
- L2312 **export** fn `resolvingSpells`
- L2319 **export** fn `handCards`
- L2326 **export** fn `zoneList`
- L2330 **export** fn `isIdle`
- L2334 **export** fn `instancesIn`
- L2339 **export** fn `swapOf`
- L2348 **export** fn `attackSwapCandidates`
- L2380 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1689 · and:1691 · or:1693 · compare:1695 · enteredRaceThisTurn:1702 · attackedThisTurn:1704 · linkedWith:1706 · extraTurnNow:1712 · selfIsEvolution:1714 · summonedThisTurn:1720 · otherBrokeThisTurn:1722 · castThisTurn:1724 · turnTally:1726 · chosenDistinctNames:1744 · didNot:1748 · leftBattleThisTurn:1750 · shieldLeftThisTurn:1752 · shieldBuriedThisTurn:1754 · gravePutThisTurn:1756 · enteredFreeThisTurn:1758 · nthAttackThisTurn:1760 · enteredNamedThisTurn:1762 · firstAttackThisTurn:1764 · crossed:1766 · entry:1770 · castByName:1779 · godLinked:1781 · shieldForce:1783 · selfPower:1787 · paidWithRace:1792 · hadUnderCost:1794 · godLinkCount:1796 · selfMatches:1798 · attackingPlayer:1800 · shieldAddedThisTurn:1802 · discardedThisTurn:1804 · destroyedThisTurn:1806 · attackingCreature:1809 · abareAttack:1811 · firstOwnDestroyed:1815 · selfAttacking:1817 · moreCivsThanFoe:1819 · civsInBattle:1823 · hostAlsoGear:1839 · otherEquipped:1843 · firstOfName:1845 · gearAttached:1847 · ownPowerLargest:1851 · underHas:1855 · chosenLostBattle:1857 · leftTapped:1859 · manaMoreThanFoe:1861 · soulKinds:1863 · chosenTotalCost:1865 · otherAwokeThisTurn:1867 · goingSecond:1869 · enteredLastOwnTurn:1871 · leftByFoeEffect:1873 · ownFirstTurn:1875 · sameNameCount:1877 · battleWinsThisTurn:1881 · brokeThisAttack:1883 · brokeShieldThisTurn:1885 · manaLeftThisTurn:1887 · selfTapped:1889 · wonBattleThisTurn:1892 · selfEnteredThisTurn:1894 · attackedWithPower:1896 · subjectEnteredFree:1900 · enteredThisTurn:1905 · hasAura:1909 · olCrossed:1913 · underCount:1917 · opponentTurn:1919 · inExtraTurn:1921 · selfUnattackedThisTurn:1923 · firstAttackOnMe:1925 · shieldsBrokenThisTurn:1927 · playedFreeThisTurn:1929 · enteredByRevolution:1933 · usedThisTurn:1935 · chosenMatches:1937 · selfEnteredByAlt:1942 · selfHyper:1945 · selfHasWeapon:1947 · selfFirstTap:1949 · selfAttackCount:1950 · selfSealed:1955 · manaPutThisTurn:1957 · selfUntappedAtStart:1959 · firstTapThisTurn:1961

