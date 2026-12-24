---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2366行）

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
- L682 **export** fn `canTapAbility`
- L692 **export** fn `tapAbilitySources`
- L700 **export** fn `gearsOn`
- L705 **export** fn `matchFace`
- L731 **export** interface `ActiveStatic`
- L738 **export** fn `activeStatics`
- L742 fn `activeStaticsImpl`
- L765 **export** fn `abilitiesIgnored`
- L775 fn `faceUpShieldsIgnored`
- L779 fn `turnIgnored`
- L793 fn `permanentIgnores`
- L804 **export** fn `spellEffectsIgnored`
- L811 fn `namedIgnored`
- L820 **export** fn `cardLabel`
- L837 **export** fn `shieldTriggerIgnored`
- L854 **export** fn `shieldTriggerLocked`
- L862 fn `ownerMatches`
- L866 fn `appliesToCreature`
- L876 fn `mergeKeywords`
- L896 **export** fn `keywords`
- L900 fn `keywordsImpl`
- L928 **export** fn `withoutAttackLocks`
- L934 **export** fn `ignoresAttackLocks`
- L938 **export** fn `power`
- L944 fn `staticPower`
- L954 fn `powerImpl`
- L986 **export** fn `foeCutCandidates`
- L990 **export** fn `breakerCount`
- L1011 fn `justDiving`
- L1018 **export** fn `isUntargetable`
- L1034 **export** fn `cannotBeAttacked`
- L1040 **export** fn `oncePerTurnCostMods`
- L1061 **export** fn `effectiveCost`
- L1069 fn `effectiveCostImpl`
- L1170 fn `civFloor`
- L1175 **export** fn `evolveCount`
- L1180 fn `bestEvolveTotal`
- L1187 **export** fn `tapDiscount`
- L1193 **export** fn `usesHyperEnergy`
- L1205 **export** fn `sasageruCandidates`
- L1217 **export** fn `minimalSacrifice`
- L1232 **export** fn `playLimitReached`
- L1247 **export** fn `isAura`
- L1252 **export** fn `gearEvolutionBases`
- L1256 **export** fn `isCrossGear`
- L1261 **export** fn `isGrCard`
- L1266 **export** fn `canCross`
- L1276 **export** fn `openDeckTop`
- L1281 **export** fn `cannotLeaveNow`
- L1292 **export** fn `cuteness`
- L1298 **export** fn `cannotLose`
- L1308 **export** fn `handProtected`
- L1313 **export** fn `forcedAttackers`
- L1319 **export** const `sharesGraveSpellCiv`
- L1327 **export** fn `entryBlocked`
- L1347 **export** fn `useBlocked`
- L1367 **export** fn `freeCross`
- L1372 **export** fn `crossCost`
- L1385 **export** fn `crossPayment`
- L1395 **export** fn `playRestriction`
- L1447 **export** fn `isSummoningSick`
- L1456 **export** fn `canAttackWith`
- L1460 fn `canAttackWithImpl`
- L1483 **export** fn `attackTargets`
- L1492 fn `attackTargetsImpl`
- L1555 **export** fn `blockersFor`
- L1589 fn `wantsPermanent`
- L1593 **export** fn `targetCandidates`
- L1625 **export** fn `faceUpShieldCards`
- L1629 **export** fn `countQuantity`
- L1671 **export** fn `evalCondition`
- L1955 fn `simpleSpec`
- L1960 **export** fn `multiEvolveSpec`
- L1965 **export** fn `evolveSourceCandidates`
- L1983 fn `slotsMatch`
- L1989 **export** fn `validEvolveSources`
- L2001 **export** fn `defaultEvolveSources`
- L2029 **export** fn `evolutionBases`
- L2051 fn `matchesEvolvesFrom`
- L2060 **export** fn `canBeEvolutionSource`
- L2074 **export** fn `choosePayment`
- L2082 **export** fn `untappedPaySources`
- L2090 **export** fn `manaNumber`
- L2096 **export** fn `payMana`
- L2152 fn `assignCivs`
- L2170 **export** fn `altCost`
- L2181 fn `altCostBase`
- L2208 **export** fn `altPayment`
- L2215 fn `spellUnpayable`
- L2219 **export** fn `altPlaysOf`
- L2236 **export** fn `altUsable`
- L2252 **export** fn `canPlayAlt`
- L2260 **export** fn `fushigiCandidates`
- L2264 **export** fn `canPlay`
- L2268 fn `canPlayImpl`
- L2289 **export** fn `untappedManaCount`
- L2294 **export** fn `resolvingSpells`
- L2301 **export** fn `handCards`
- L2308 **export** fn `zoneList`
- L2312 **export** fn `isIdle`
- L2316 **export** fn `instancesIn`
- L2321 **export** fn `swapOf`
- L2330 **export** fn `attackSwapCandidates`
- L2362 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1673 · and:1675 · or:1677 · compare:1679 · enteredRaceThisTurn:1686 · attackedThisTurn:1688 · linkedWith:1690 · extraTurnNow:1696 · selfIsEvolution:1698 · summonedThisTurn:1704 · otherBrokeThisTurn:1706 · castThisTurn:1708 · turnTally:1710 · chosenDistinctNames:1728 · didNot:1732 · leftBattleThisTurn:1734 · shieldLeftThisTurn:1736 · shieldBuriedThisTurn:1738 · gravePutThisTurn:1740 · enteredFreeThisTurn:1742 · nthAttackThisTurn:1744 · enteredNamedThisTurn:1746 · firstAttackThisTurn:1748 · crossed:1750 · entry:1754 · castByName:1763 · godLinked:1765 · shieldForce:1767 · selfPower:1771 · paidWithRace:1776 · hadUnderCost:1778 · godLinkCount:1780 · selfMatches:1782 · attackingPlayer:1784 · shieldAddedThisTurn:1786 · discardedThisTurn:1788 · destroyedThisTurn:1790 · attackingCreature:1793 · abareAttack:1795 · firstOwnDestroyed:1799 · selfAttacking:1801 · moreCivsThanFoe:1803 · civsInBattle:1807 · hostAlsoGear:1823 · otherEquipped:1827 · firstOfName:1829 · gearAttached:1831 · ownPowerLargest:1835 · underHas:1839 · chosenLostBattle:1841 · leftTapped:1843 · manaMoreThanFoe:1845 · soulKinds:1847 · chosenTotalCost:1849 · otherAwokeThisTurn:1851 · goingSecond:1853 · enteredLastOwnTurn:1855 · leftByFoeEffect:1857 · ownFirstTurn:1859 · sameNameCount:1861 · battleWinsThisTurn:1865 · brokeThisAttack:1867 · brokeShieldThisTurn:1869 · selfTapped:1871 · wonBattleThisTurn:1874 · selfEnteredThisTurn:1876 · attackedWithPower:1878 · subjectEnteredFree:1882 · enteredThisTurn:1887 · hasAura:1891 · olCrossed:1895 · underCount:1899 · opponentTurn:1901 · inExtraTurn:1903 · selfUnattackedThisTurn:1905 · firstAttackOnMe:1907 · shieldsBrokenThisTurn:1909 · playedFreeThisTurn:1911 · enteredByRevolution:1915 · usedThisTurn:1917 · chosenMatches:1919 · selfEnteredByAlt:1924 · selfHyper:1927 · selfHasWeapon:1929 · selfFirstTap:1931 · selfAttackCount:1932 · selfSealed:1937 · manaPutThisTurn:1939 · selfUntappedAtStart:1941 · firstTapThisTurn:1943

