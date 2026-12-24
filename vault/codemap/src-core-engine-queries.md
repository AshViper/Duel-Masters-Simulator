---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2351行）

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
- L669 **export** fn `canTapAbility`
- L679 **export** fn `tapAbilitySources`
- L687 **export** fn `gearsOn`
- L692 **export** fn `matchFace`
- L718 **export** interface `ActiveStatic`
- L725 **export** fn `activeStatics`
- L729 fn `activeStaticsImpl`
- L752 **export** fn `abilitiesIgnored`
- L762 fn `faceUpShieldsIgnored`
- L766 fn `turnIgnored`
- L780 fn `permanentIgnores`
- L791 **export** fn `spellEffectsIgnored`
- L798 fn `namedIgnored`
- L807 **export** fn `cardLabel`
- L824 **export** fn `shieldTriggerIgnored`
- L841 **export** fn `shieldTriggerLocked`
- L849 fn `ownerMatches`
- L853 fn `appliesToCreature`
- L863 fn `mergeKeywords`
- L883 **export** fn `keywords`
- L887 fn `keywordsImpl`
- L915 **export** fn `withoutAttackLocks`
- L921 **export** fn `ignoresAttackLocks`
- L925 **export** fn `power`
- L931 fn `staticPower`
- L941 fn `powerImpl`
- L973 **export** fn `foeCutCandidates`
- L977 **export** fn `breakerCount`
- L998 fn `justDiving`
- L1005 **export** fn `isUntargetable`
- L1021 **export** fn `cannotBeAttacked`
- L1027 **export** fn `oncePerTurnCostMods`
- L1048 **export** fn `effectiveCost`
- L1056 fn `effectiveCostImpl`
- L1157 fn `civFloor`
- L1162 **export** fn `evolveCount`
- L1167 fn `bestEvolveTotal`
- L1174 **export** fn `tapDiscount`
- L1180 **export** fn `usesHyperEnergy`
- L1192 **export** fn `sasageruCandidates`
- L1204 **export** fn `minimalSacrifice`
- L1219 **export** fn `playLimitReached`
- L1234 **export** fn `isAura`
- L1239 **export** fn `gearEvolutionBases`
- L1243 **export** fn `isCrossGear`
- L1248 **export** fn `isGrCard`
- L1253 **export** fn `canCross`
- L1263 **export** fn `openDeckTop`
- L1268 **export** fn `cannotLeaveNow`
- L1279 **export** fn `cuteness`
- L1285 **export** fn `cannotLose`
- L1295 **export** fn `handProtected`
- L1300 **export** fn `forcedAttackers`
- L1306 **export** const `sharesGraveSpellCiv`
- L1314 **export** fn `entryBlocked`
- L1334 **export** fn `useBlocked`
- L1354 **export** fn `freeCross`
- L1359 **export** fn `crossCost`
- L1372 **export** fn `crossPayment`
- L1382 **export** fn `playRestriction`
- L1432 **export** fn `isSummoningSick`
- L1441 **export** fn `canAttackWith`
- L1445 fn `canAttackWithImpl`
- L1468 **export** fn `attackTargets`
- L1477 fn `attackTargetsImpl`
- L1540 **export** fn `blockersFor`
- L1574 fn `wantsPermanent`
- L1578 **export** fn `targetCandidates`
- L1610 **export** fn `faceUpShieldCards`
- L1614 **export** fn `countQuantity`
- L1656 **export** fn `evalCondition`
- L1940 fn `simpleSpec`
- L1945 **export** fn `multiEvolveSpec`
- L1950 **export** fn `evolveSourceCandidates`
- L1968 fn `slotsMatch`
- L1974 **export** fn `validEvolveSources`
- L1986 **export** fn `defaultEvolveSources`
- L2014 **export** fn `evolutionBases`
- L2036 fn `matchesEvolvesFrom`
- L2045 **export** fn `canBeEvolutionSource`
- L2059 **export** fn `choosePayment`
- L2067 **export** fn `untappedPaySources`
- L2075 **export** fn `manaNumber`
- L2081 **export** fn `payMana`
- L2137 fn `assignCivs`
- L2155 **export** fn `altCost`
- L2166 fn `altCostBase`
- L2193 **export** fn `altPayment`
- L2200 fn `spellUnpayable`
- L2204 **export** fn `altPlaysOf`
- L2221 **export** fn `altUsable`
- L2237 **export** fn `canPlayAlt`
- L2245 **export** fn `fushigiCandidates`
- L2249 **export** fn `canPlay`
- L2253 fn `canPlayImpl`
- L2274 **export** fn `untappedManaCount`
- L2279 **export** fn `resolvingSpells`
- L2286 **export** fn `handCards`
- L2293 **export** fn `zoneList`
- L2297 **export** fn `isIdle`
- L2301 **export** fn `instancesIn`
- L2306 **export** fn `swapOf`
- L2315 **export** fn `attackSwapCandidates`
- L2347 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1658 · and:1660 · or:1662 · compare:1664 · enteredRaceThisTurn:1671 · attackedThisTurn:1673 · linkedWith:1675 · extraTurnNow:1681 · selfIsEvolution:1683 · summonedThisTurn:1689 · otherBrokeThisTurn:1691 · castThisTurn:1693 · turnTally:1695 · chosenDistinctNames:1713 · didNot:1717 · leftBattleThisTurn:1719 · shieldLeftThisTurn:1721 · shieldBuriedThisTurn:1723 · gravePutThisTurn:1725 · enteredFreeThisTurn:1727 · nthAttackThisTurn:1729 · enteredNamedThisTurn:1731 · firstAttackThisTurn:1733 · crossed:1735 · entry:1739 · castByName:1748 · godLinked:1750 · shieldForce:1752 · selfPower:1756 · paidWithRace:1761 · hadUnderCost:1763 · godLinkCount:1765 · selfMatches:1767 · attackingPlayer:1769 · shieldAddedThisTurn:1771 · discardedThisTurn:1773 · destroyedThisTurn:1775 · attackingCreature:1778 · abareAttack:1780 · firstOwnDestroyed:1784 · selfAttacking:1786 · moreCivsThanFoe:1788 · civsInBattle:1792 · hostAlsoGear:1808 · otherEquipped:1812 · firstOfName:1814 · gearAttached:1816 · ownPowerLargest:1820 · underHas:1824 · chosenLostBattle:1826 · leftTapped:1828 · manaMoreThanFoe:1830 · soulKinds:1832 · chosenTotalCost:1834 · otherAwokeThisTurn:1836 · goingSecond:1838 · enteredLastOwnTurn:1840 · leftByFoeEffect:1842 · ownFirstTurn:1844 · sameNameCount:1846 · battleWinsThisTurn:1850 · brokeThisAttack:1852 · brokeShieldThisTurn:1854 · selfTapped:1856 · wonBattleThisTurn:1859 · selfEnteredThisTurn:1861 · attackedWithPower:1863 · subjectEnteredFree:1867 · enteredThisTurn:1872 · hasAura:1876 · olCrossed:1880 · underCount:1884 · opponentTurn:1886 · inExtraTurn:1888 · selfUnattackedThisTurn:1890 · firstAttackOnMe:1892 · shieldsBrokenThisTurn:1894 · playedFreeThisTurn:1896 · enteredByRevolution:1900 · usedThisTurn:1902 · chosenMatches:1904 · selfEnteredByAlt:1909 · selfHyper:1912 · selfHasWeapon:1914 · selfFirstTap:1916 · selfAttackCount:1917 · selfSealed:1922 · manaPutThisTurn:1924 · selfUntappedAtStart:1926 · firstTapThisTurn:1928

