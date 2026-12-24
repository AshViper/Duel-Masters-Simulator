---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2349行）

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
- L667 **export** fn `canTapAbility`
- L677 **export** fn `tapAbilitySources`
- L685 **export** fn `gearsOn`
- L690 **export** fn `matchFace`
- L716 **export** interface `ActiveStatic`
- L723 **export** fn `activeStatics`
- L727 fn `activeStaticsImpl`
- L750 **export** fn `abilitiesIgnored`
- L760 fn `faceUpShieldsIgnored`
- L764 fn `turnIgnored`
- L778 fn `permanentIgnores`
- L789 **export** fn `spellEffectsIgnored`
- L796 fn `namedIgnored`
- L805 **export** fn `cardLabel`
- L822 **export** fn `shieldTriggerIgnored`
- L839 **export** fn `shieldTriggerLocked`
- L847 fn `ownerMatches`
- L851 fn `appliesToCreature`
- L861 fn `mergeKeywords`
- L881 **export** fn `keywords`
- L885 fn `keywordsImpl`
- L913 **export** fn `withoutAttackLocks`
- L919 **export** fn `ignoresAttackLocks`
- L923 **export** fn `power`
- L929 fn `staticPower`
- L939 fn `powerImpl`
- L971 **export** fn `foeCutCandidates`
- L975 **export** fn `breakerCount`
- L996 fn `justDiving`
- L1003 **export** fn `isUntargetable`
- L1019 **export** fn `cannotBeAttacked`
- L1025 **export** fn `oncePerTurnCostMods`
- L1046 **export** fn `effectiveCost`
- L1054 fn `effectiveCostImpl`
- L1155 fn `civFloor`
- L1160 **export** fn `evolveCount`
- L1165 fn `bestEvolveTotal`
- L1172 **export** fn `tapDiscount`
- L1178 **export** fn `usesHyperEnergy`
- L1190 **export** fn `sasageruCandidates`
- L1202 **export** fn `minimalSacrifice`
- L1217 **export** fn `playLimitReached`
- L1232 **export** fn `isAura`
- L1237 **export** fn `gearEvolutionBases`
- L1241 **export** fn `isCrossGear`
- L1246 **export** fn `isGrCard`
- L1251 **export** fn `canCross`
- L1261 **export** fn `openDeckTop`
- L1266 **export** fn `cannotLeaveNow`
- L1277 **export** fn `cuteness`
- L1283 **export** fn `cannotLose`
- L1293 **export** fn `handProtected`
- L1298 **export** fn `forcedAttackers`
- L1304 **export** const `sharesGraveSpellCiv`
- L1312 **export** fn `entryBlocked`
- L1332 **export** fn `useBlocked`
- L1352 **export** fn `freeCross`
- L1357 **export** fn `crossCost`
- L1370 **export** fn `crossPayment`
- L1380 **export** fn `playRestriction`
- L1430 **export** fn `isSummoningSick`
- L1439 **export** fn `canAttackWith`
- L1443 fn `canAttackWithImpl`
- L1466 **export** fn `attackTargets`
- L1475 fn `attackTargetsImpl`
- L1538 **export** fn `blockersFor`
- L1572 fn `wantsPermanent`
- L1576 **export** fn `targetCandidates`
- L1608 **export** fn `faceUpShieldCards`
- L1612 **export** fn `countQuantity`
- L1654 **export** fn `evalCondition`
- L1938 fn `simpleSpec`
- L1943 **export** fn `multiEvolveSpec`
- L1948 **export** fn `evolveSourceCandidates`
- L1966 fn `slotsMatch`
- L1972 **export** fn `validEvolveSources`
- L1984 **export** fn `defaultEvolveSources`
- L2012 **export** fn `evolutionBases`
- L2034 fn `matchesEvolvesFrom`
- L2043 **export** fn `canBeEvolutionSource`
- L2057 **export** fn `choosePayment`
- L2065 **export** fn `untappedPaySources`
- L2073 **export** fn `manaNumber`
- L2079 **export** fn `payMana`
- L2135 fn `assignCivs`
- L2153 **export** fn `altCost`
- L2164 fn `altCostBase`
- L2191 **export** fn `altPayment`
- L2198 fn `spellUnpayable`
- L2202 **export** fn `altPlaysOf`
- L2219 **export** fn `altUsable`
- L2235 **export** fn `canPlayAlt`
- L2243 **export** fn `fushigiCandidates`
- L2247 **export** fn `canPlay`
- L2251 fn `canPlayImpl`
- L2272 **export** fn `untappedManaCount`
- L2277 **export** fn `resolvingSpells`
- L2284 **export** fn `handCards`
- L2291 **export** fn `zoneList`
- L2295 **export** fn `isIdle`
- L2299 **export** fn `instancesIn`
- L2304 **export** fn `swapOf`
- L2313 **export** fn `attackSwapCandidates`
- L2345 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1656 · and:1658 · or:1660 · compare:1662 · enteredRaceThisTurn:1669 · attackedThisTurn:1671 · linkedWith:1673 · extraTurnNow:1679 · selfIsEvolution:1681 · summonedThisTurn:1687 · otherBrokeThisTurn:1689 · castThisTurn:1691 · turnTally:1693 · chosenDistinctNames:1711 · didNot:1715 · leftBattleThisTurn:1717 · shieldLeftThisTurn:1719 · shieldBuriedThisTurn:1721 · gravePutThisTurn:1723 · enteredFreeThisTurn:1725 · nthAttackThisTurn:1727 · enteredNamedThisTurn:1729 · firstAttackThisTurn:1731 · crossed:1733 · entry:1737 · castByName:1746 · godLinked:1748 · shieldForce:1750 · selfPower:1754 · paidWithRace:1759 · hadUnderCost:1761 · godLinkCount:1763 · selfMatches:1765 · attackingPlayer:1767 · shieldAddedThisTurn:1769 · discardedThisTurn:1771 · destroyedThisTurn:1773 · attackingCreature:1776 · abareAttack:1778 · firstOwnDestroyed:1782 · selfAttacking:1784 · moreCivsThanFoe:1786 · civsInBattle:1790 · hostAlsoGear:1806 · otherEquipped:1810 · firstOfName:1812 · gearAttached:1814 · ownPowerLargest:1818 · underHas:1822 · chosenLostBattle:1824 · leftTapped:1826 · manaMoreThanFoe:1828 · soulKinds:1830 · chosenTotalCost:1832 · otherAwokeThisTurn:1834 · goingSecond:1836 · enteredLastOwnTurn:1838 · leftByFoeEffect:1840 · ownFirstTurn:1842 · sameNameCount:1844 · battleWinsThisTurn:1848 · brokeThisAttack:1850 · brokeShieldThisTurn:1852 · selfTapped:1854 · wonBattleThisTurn:1857 · selfEnteredThisTurn:1859 · attackedWithPower:1861 · subjectEnteredFree:1865 · enteredThisTurn:1870 · hasAura:1874 · olCrossed:1878 · underCount:1882 · opponentTurn:1884 · inExtraTurn:1886 · selfUnattackedThisTurn:1888 · firstAttackOnMe:1890 · shieldsBrokenThisTurn:1892 · playedFreeThisTurn:1894 · enteredByRevolution:1898 · usedThisTurn:1900 · chosenMatches:1902 · selfEnteredByAlt:1907 · selfHyper:1910 · selfHasWeapon:1912 · selfFirstTap:1914 · selfAttackCount:1915 · selfSealed:1920 · manaPutThisTurn:1922 · selfUntappedAtStart:1924 · firstTapThisTurn:1926

