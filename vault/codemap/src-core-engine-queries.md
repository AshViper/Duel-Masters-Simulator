---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2379行）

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
- L695 **export** fn `canTapAbility`
- L705 **export** fn `tapAbilitySources`
- L713 **export** fn `gearsOn`
- L718 **export** fn `matchFace`
- L744 **export** interface `ActiveStatic`
- L751 **export** fn `activeStatics`
- L755 fn `activeStaticsImpl`
- L778 **export** fn `abilitiesIgnored`
- L788 fn `faceUpShieldsIgnored`
- L792 fn `turnIgnored`
- L806 fn `permanentIgnores`
- L817 **export** fn `spellEffectsIgnored`
- L824 fn `namedIgnored`
- L833 **export** fn `cardLabel`
- L850 **export** fn `shieldTriggerIgnored`
- L867 **export** fn `shieldTriggerLocked`
- L875 fn `ownerMatches`
- L879 fn `appliesToCreature`
- L889 fn `mergeKeywords`
- L909 **export** fn `keywords`
- L913 fn `keywordsImpl`
- L941 **export** fn `withoutAttackLocks`
- L947 **export** fn `ignoresAttackLocks`
- L951 **export** fn `power`
- L957 fn `staticPower`
- L967 fn `powerImpl`
- L999 **export** fn `foeCutCandidates`
- L1003 **export** fn `breakerCount`
- L1024 fn `justDiving`
- L1031 **export** fn `isUntargetable`
- L1047 **export** fn `cannotBeAttacked`
- L1053 **export** fn `oncePerTurnCostMods`
- L1074 **export** fn `effectiveCost`
- L1082 fn `effectiveCostImpl`
- L1183 fn `civFloor`
- L1188 **export** fn `evolveCount`
- L1193 fn `bestEvolveTotal`
- L1200 **export** fn `tapDiscount`
- L1206 **export** fn `usesHyperEnergy`
- L1218 **export** fn `sasageruCandidates`
- L1230 **export** fn `minimalSacrifice`
- L1245 **export** fn `playLimitReached`
- L1260 **export** fn `isAura`
- L1265 **export** fn `gearEvolutionBases`
- L1269 **export** fn `isCrossGear`
- L1274 **export** fn `isGrCard`
- L1279 **export** fn `canCross`
- L1289 **export** fn `openDeckTop`
- L1294 **export** fn `cannotLeaveNow`
- L1305 **export** fn `cuteness`
- L1311 **export** fn `cannotLose`
- L1321 **export** fn `handProtected`
- L1326 **export** fn `forcedAttackers`
- L1332 **export** const `sharesGraveSpellCiv`
- L1340 **export** fn `entryBlocked`
- L1360 **export** fn `useBlocked`
- L1380 **export** fn `freeCross`
- L1385 **export** fn `crossCost`
- L1398 **export** fn `crossPayment`
- L1408 **export** fn `playRestriction`
- L1460 **export** fn `isSummoningSick`
- L1469 **export** fn `canAttackWith`
- L1473 fn `canAttackWithImpl`
- L1496 **export** fn `attackTargets`
- L1505 fn `attackTargetsImpl`
- L1568 **export** fn `blockersFor`
- L1602 fn `wantsPermanent`
- L1606 **export** fn `targetCandidates`
- L1638 **export** fn `faceUpShieldCards`
- L1642 **export** fn `countQuantity`
- L1684 **export** fn `evalCondition`
- L1968 fn `simpleSpec`
- L1973 **export** fn `multiEvolveSpec`
- L1978 **export** fn `evolveSourceCandidates`
- L1996 fn `slotsMatch`
- L2002 **export** fn `validEvolveSources`
- L2014 **export** fn `defaultEvolveSources`
- L2042 **export** fn `evolutionBases`
- L2064 fn `matchesEvolvesFrom`
- L2073 **export** fn `canBeEvolutionSource`
- L2087 **export** fn `choosePayment`
- L2095 **export** fn `untappedPaySources`
- L2103 **export** fn `manaNumber`
- L2109 **export** fn `payMana`
- L2165 fn `assignCivs`
- L2183 **export** fn `altCost`
- L2194 fn `altCostBase`
- L2221 **export** fn `altPayment`
- L2228 fn `spellUnpayable`
- L2232 **export** fn `altPlaysOf`
- L2249 **export** fn `altUsable`
- L2265 **export** fn `canPlayAlt`
- L2273 **export** fn `fushigiCandidates`
- L2277 **export** fn `canPlay`
- L2281 fn `canPlayImpl`
- L2302 **export** fn `untappedManaCount`
- L2307 **export** fn `resolvingSpells`
- L2314 **export** fn `handCards`
- L2321 **export** fn `zoneList`
- L2325 **export** fn `isIdle`
- L2329 **export** fn `instancesIn`
- L2334 **export** fn `swapOf`
- L2343 **export** fn `attackSwapCandidates`
- L2375 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1686 · and:1688 · or:1690 · compare:1692 · enteredRaceThisTurn:1699 · attackedThisTurn:1701 · linkedWith:1703 · extraTurnNow:1709 · selfIsEvolution:1711 · summonedThisTurn:1717 · otherBrokeThisTurn:1719 · castThisTurn:1721 · turnTally:1723 · chosenDistinctNames:1741 · didNot:1745 · leftBattleThisTurn:1747 · shieldLeftThisTurn:1749 · shieldBuriedThisTurn:1751 · gravePutThisTurn:1753 · enteredFreeThisTurn:1755 · nthAttackThisTurn:1757 · enteredNamedThisTurn:1759 · firstAttackThisTurn:1761 · crossed:1763 · entry:1767 · castByName:1776 · godLinked:1778 · shieldForce:1780 · selfPower:1784 · paidWithRace:1789 · hadUnderCost:1791 · godLinkCount:1793 · selfMatches:1795 · attackingPlayer:1797 · shieldAddedThisTurn:1799 · discardedThisTurn:1801 · destroyedThisTurn:1803 · attackingCreature:1806 · abareAttack:1808 · firstOwnDestroyed:1812 · selfAttacking:1814 · moreCivsThanFoe:1816 · civsInBattle:1820 · hostAlsoGear:1836 · otherEquipped:1840 · firstOfName:1842 · gearAttached:1844 · ownPowerLargest:1848 · underHas:1852 · chosenLostBattle:1854 · leftTapped:1856 · manaMoreThanFoe:1858 · soulKinds:1860 · chosenTotalCost:1862 · otherAwokeThisTurn:1864 · goingSecond:1866 · enteredLastOwnTurn:1868 · leftByFoeEffect:1870 · ownFirstTurn:1872 · sameNameCount:1874 · battleWinsThisTurn:1878 · brokeThisAttack:1880 · brokeShieldThisTurn:1882 · selfTapped:1884 · wonBattleThisTurn:1887 · selfEnteredThisTurn:1889 · attackedWithPower:1891 · subjectEnteredFree:1895 · enteredThisTurn:1900 · hasAura:1904 · olCrossed:1908 · underCount:1912 · opponentTurn:1914 · inExtraTurn:1916 · selfUnattackedThisTurn:1918 · firstAttackOnMe:1920 · shieldsBrokenThisTurn:1922 · playedFreeThisTurn:1924 · enteredByRevolution:1928 · usedThisTurn:1930 · chosenMatches:1932 · selfEnteredByAlt:1937 · selfHyper:1940 · selfHasWeapon:1942 · selfFirstTap:1944 · selfAttackCount:1945 · selfSealed:1950 · manaPutThisTurn:1952 · selfUntappedAtStart:1954 · firstTapThisTurn:1956

