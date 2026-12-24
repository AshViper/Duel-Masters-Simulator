---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2364行）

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
- L307 **export** fn `isIgnored`
- L317 **export** fn `battleCards`
- L323 **export** fn `battleAndFields`
- L328 **export** fn `castleShields`
- L335 **export** fn `isFortified`
- L339 **export** fn `isCastleDef`
- L344 **export** fn `canSummonFromZone`
- L354 **export** fn `canChargeCard`
- L362 **export** fn `graveManaLocked`
- L368 **export** fn `zoneSummonSource`
- L388 fn `shieldCopyDef`
- L396 fn `hyperDef`
- L413 **export** fn `hyperizeCandidates`
- L431 **export** fn `manaHasAllCivs`
- L444 fn `payCivs`
- L455 fn `hasRace`
- L459 **export** fn `matchFilter`
- L469 **export** fn `matchTwinSpellSide`
- L478 fn `matchFilterImpl`
- L680 **export** fn `canTapAbility`
- L690 **export** fn `tapAbilitySources`
- L698 **export** fn `gearsOn`
- L703 **export** fn `matchFace`
- L729 **export** interface `ActiveStatic`
- L736 **export** fn `activeStatics`
- L740 fn `activeStaticsImpl`
- L763 **export** fn `abilitiesIgnored`
- L773 fn `faceUpShieldsIgnored`
- L777 fn `turnIgnored`
- L791 fn `permanentIgnores`
- L802 **export** fn `spellEffectsIgnored`
- L809 fn `namedIgnored`
- L818 **export** fn `cardLabel`
- L835 **export** fn `shieldTriggerIgnored`
- L852 **export** fn `shieldTriggerLocked`
- L860 fn `ownerMatches`
- L864 fn `appliesToCreature`
- L874 fn `mergeKeywords`
- L894 **export** fn `keywords`
- L898 fn `keywordsImpl`
- L926 **export** fn `withoutAttackLocks`
- L932 **export** fn `ignoresAttackLocks`
- L936 **export** fn `power`
- L942 fn `staticPower`
- L952 fn `powerImpl`
- L984 **export** fn `foeCutCandidates`
- L988 **export** fn `breakerCount`
- L1009 fn `justDiving`
- L1016 **export** fn `isUntargetable`
- L1032 **export** fn `cannotBeAttacked`
- L1038 **export** fn `oncePerTurnCostMods`
- L1059 **export** fn `effectiveCost`
- L1067 fn `effectiveCostImpl`
- L1168 fn `civFloor`
- L1173 **export** fn `evolveCount`
- L1178 fn `bestEvolveTotal`
- L1185 **export** fn `tapDiscount`
- L1191 **export** fn `usesHyperEnergy`
- L1203 **export** fn `sasageruCandidates`
- L1215 **export** fn `minimalSacrifice`
- L1230 **export** fn `playLimitReached`
- L1245 **export** fn `isAura`
- L1250 **export** fn `gearEvolutionBases`
- L1254 **export** fn `isCrossGear`
- L1259 **export** fn `isGrCard`
- L1264 **export** fn `canCross`
- L1274 **export** fn `openDeckTop`
- L1279 **export** fn `cannotLeaveNow`
- L1290 **export** fn `cuteness`
- L1296 **export** fn `cannotLose`
- L1306 **export** fn `handProtected`
- L1311 **export** fn `forcedAttackers`
- L1317 **export** const `sharesGraveSpellCiv`
- L1325 **export** fn `entryBlocked`
- L1345 **export** fn `useBlocked`
- L1365 **export** fn `freeCross`
- L1370 **export** fn `crossCost`
- L1383 **export** fn `crossPayment`
- L1393 **export** fn `playRestriction`
- L1445 **export** fn `isSummoningSick`
- L1454 **export** fn `canAttackWith`
- L1458 fn `canAttackWithImpl`
- L1481 **export** fn `attackTargets`
- L1490 fn `attackTargetsImpl`
- L1553 **export** fn `blockersFor`
- L1587 fn `wantsPermanent`
- L1591 **export** fn `targetCandidates`
- L1623 **export** fn `faceUpShieldCards`
- L1627 **export** fn `countQuantity`
- L1669 **export** fn `evalCondition`
- L1953 fn `simpleSpec`
- L1958 **export** fn `multiEvolveSpec`
- L1963 **export** fn `evolveSourceCandidates`
- L1981 fn `slotsMatch`
- L1987 **export** fn `validEvolveSources`
- L1999 **export** fn `defaultEvolveSources`
- L2027 **export** fn `evolutionBases`
- L2049 fn `matchesEvolvesFrom`
- L2058 **export** fn `canBeEvolutionSource`
- L2072 **export** fn `choosePayment`
- L2080 **export** fn `untappedPaySources`
- L2088 **export** fn `manaNumber`
- L2094 **export** fn `payMana`
- L2150 fn `assignCivs`
- L2168 **export** fn `altCost`
- L2179 fn `altCostBase`
- L2206 **export** fn `altPayment`
- L2213 fn `spellUnpayable`
- L2217 **export** fn `altPlaysOf`
- L2234 **export** fn `altUsable`
- L2250 **export** fn `canPlayAlt`
- L2258 **export** fn `fushigiCandidates`
- L2262 **export** fn `canPlay`
- L2266 fn `canPlayImpl`
- L2287 **export** fn `untappedManaCount`
- L2292 **export** fn `resolvingSpells`
- L2299 **export** fn `handCards`
- L2306 **export** fn `zoneList`
- L2310 **export** fn `isIdle`
- L2314 **export** fn `instancesIn`
- L2319 **export** fn `swapOf`
- L2328 **export** fn `attackSwapCandidates`
- L2360 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1671 · and:1673 · or:1675 · compare:1677 · enteredRaceThisTurn:1684 · attackedThisTurn:1686 · linkedWith:1688 · extraTurnNow:1694 · selfIsEvolution:1696 · summonedThisTurn:1702 · otherBrokeThisTurn:1704 · castThisTurn:1706 · turnTally:1708 · chosenDistinctNames:1726 · didNot:1730 · leftBattleThisTurn:1732 · shieldLeftThisTurn:1734 · shieldBuriedThisTurn:1736 · gravePutThisTurn:1738 · enteredFreeThisTurn:1740 · nthAttackThisTurn:1742 · enteredNamedThisTurn:1744 · firstAttackThisTurn:1746 · crossed:1748 · entry:1752 · castByName:1761 · godLinked:1763 · shieldForce:1765 · selfPower:1769 · paidWithRace:1774 · hadUnderCost:1776 · godLinkCount:1778 · selfMatches:1780 · attackingPlayer:1782 · shieldAddedThisTurn:1784 · discardedThisTurn:1786 · destroyedThisTurn:1788 · attackingCreature:1791 · abareAttack:1793 · firstOwnDestroyed:1797 · selfAttacking:1799 · moreCivsThanFoe:1801 · civsInBattle:1805 · hostAlsoGear:1821 · otherEquipped:1825 · firstOfName:1827 · gearAttached:1829 · ownPowerLargest:1833 · underHas:1837 · chosenLostBattle:1839 · leftTapped:1841 · manaMoreThanFoe:1843 · soulKinds:1845 · chosenTotalCost:1847 · otherAwokeThisTurn:1849 · goingSecond:1851 · enteredLastOwnTurn:1853 · leftByFoeEffect:1855 · ownFirstTurn:1857 · sameNameCount:1859 · battleWinsThisTurn:1863 · brokeThisAttack:1865 · brokeShieldThisTurn:1867 · selfTapped:1869 · wonBattleThisTurn:1872 · selfEnteredThisTurn:1874 · attackedWithPower:1876 · subjectEnteredFree:1880 · enteredThisTurn:1885 · hasAura:1889 · olCrossed:1893 · underCount:1897 · opponentTurn:1899 · inExtraTurn:1901 · selfUnattackedThisTurn:1903 · firstAttackOnMe:1905 · shieldsBrokenThisTurn:1907 · playedFreeThisTurn:1909 · enteredByRevolution:1913 · usedThisTurn:1915 · chosenMatches:1917 · selfEnteredByAlt:1922 · selfHyper:1925 · selfHasWeapon:1927 · selfFirstTap:1929 · selfAttackCount:1930 · selfSealed:1935 · manaPutThisTurn:1937 · selfUntappedAtStart:1939 · firstTapThisTurn:1941

