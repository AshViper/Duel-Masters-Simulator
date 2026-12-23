---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2305行）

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
- L901 **export** fn `withoutAttackLocks`
- L907 **export** fn `ignoresAttackLocks`
- L911 **export** fn `power`
- L917 fn `staticPower`
- L927 fn `powerImpl`
- L953 **export** fn `foeCutCandidates`
- L957 **export** fn `breakerCount`
- L977 fn `justDiving`
- L984 **export** fn `isUntargetable`
- L1000 **export** fn `cannotBeAttacked`
- L1006 **export** fn `oncePerTurnCostMods`
- L1027 **export** fn `effectiveCost`
- L1035 fn `effectiveCostImpl`
- L1132 fn `civFloor`
- L1137 **export** fn `evolveCount`
- L1142 fn `bestEvolveTotal`
- L1149 **export** fn `tapDiscount`
- L1155 **export** fn `usesHyperEnergy`
- L1167 **export** fn `sasageruCandidates`
- L1179 **export** fn `minimalSacrifice`
- L1194 **export** fn `playLimitReached`
- L1209 **export** fn `isAura`
- L1213 **export** fn `isCrossGear`
- L1218 **export** fn `isGrCard`
- L1223 **export** fn `canCross`
- L1233 **export** fn `openDeckTop`
- L1238 **export** fn `cannotLeaveNow`
- L1249 **export** fn `cuteness`
- L1255 **export** fn `cannotLose`
- L1265 **export** fn `handProtected`
- L1270 **export** fn `forcedAttackers`
- L1276 **export** const `sharesGraveSpellCiv`
- L1284 **export** fn `entryBlocked`
- L1304 **export** fn `useBlocked`
- L1324 **export** fn `freeCross`
- L1329 **export** fn `crossCost`
- L1342 **export** fn `crossPayment`
- L1352 **export** fn `playRestriction`
- L1401 **export** fn `isSummoningSick`
- L1410 **export** fn `canAttackWith`
- L1414 fn `canAttackWithImpl`
- L1437 **export** fn `attackTargets`
- L1446 fn `attackTargetsImpl`
- L1509 **export** fn `blockersFor`
- L1542 fn `wantsPermanent`
- L1546 **export** fn `targetCandidates`
- L1578 **export** fn `faceUpShieldCards`
- L1582 **export** fn `countQuantity`
- L1622 **export** fn `evalCondition`
- L1894 fn `simpleSpec`
- L1899 **export** fn `multiEvolveSpec`
- L1904 **export** fn `evolveSourceCandidates`
- L1922 fn `slotsMatch`
- L1928 **export** fn `validEvolveSources`
- L1940 **export** fn `defaultEvolveSources`
- L1968 **export** fn `evolutionBases`
- L1990 fn `matchesEvolvesFrom`
- L1999 **export** fn `canBeEvolutionSource`
- L2013 **export** fn `choosePayment`
- L2021 **export** fn `untappedPaySources`
- L2029 **export** fn `manaNumber`
- L2035 **export** fn `payMana`
- L2091 fn `assignCivs`
- L2109 **export** fn `altCost`
- L2120 fn `altCostBase`
- L2147 **export** fn `altPayment`
- L2154 fn `spellUnpayable`
- L2158 **export** fn `altPlaysOf`
- L2175 **export** fn `altUsable`
- L2191 **export** fn `canPlayAlt`
- L2199 **export** fn `fushigiCandidates`
- L2203 **export** fn `canPlay`
- L2207 fn `canPlayImpl`
- L2228 **export** fn `untappedManaCount`
- L2233 **export** fn `resolvingSpells`
- L2240 **export** fn `handCards`
- L2247 **export** fn `zoneList`
- L2251 **export** fn `isIdle`
- L2255 **export** fn `instancesIn`
- L2260 **export** fn `swapOf`
- L2269 **export** fn `attackSwapCandidates`
- L2301 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1624 · and:1626 · or:1628 · compare:1630 · enteredRaceThisTurn:1637 · attackedThisTurn:1639 · linkedWith:1641 · extraTurnNow:1647 · selfIsEvolution:1649 · summonedThisTurn:1655 · otherBrokeThisTurn:1657 · castThisTurn:1659 · turnTally:1661 · chosenDistinctNames:1679 · didNot:1683 · leftBattleThisTurn:1685 · shieldLeftThisTurn:1687 · gravePutThisTurn:1689 · enteredFreeThisTurn:1691 · nthAttackThisTurn:1693 · enteredNamedThisTurn:1695 · firstAttackThisTurn:1697 · crossed:1699 · entry:1703 · godLinked:1712 · shieldForce:1714 · selfPower:1718 · paidWithRace:1723 · hadUnderCost:1725 · godLinkCount:1727 · selfMatches:1729 · attackingPlayer:1731 · shieldAddedThisTurn:1733 · discardedThisTurn:1735 · destroyedThisTurn:1737 · attackingCreature:1740 · abareAttack:1742 · firstOwnDestroyed:1746 · selfAttacking:1748 · civsInBattle:1750 · hostAlsoGear:1762 · otherEquipped:1766 · firstOfName:1768 · gearAttached:1770 · ownPowerLargest:1774 · underHas:1778 · chosenLostBattle:1780 · leftTapped:1782 · manaMoreThanFoe:1784 · soulKinds:1786 · chosenTotalCost:1788 · otherAwokeThisTurn:1790 · goingSecond:1792 · enteredLastOwnTurn:1794 · leftByFoeEffect:1796 · ownFirstTurn:1798 · sameNameCount:1800 · battleWinsThisTurn:1804 · brokeThisAttack:1806 · brokeShieldThisTurn:1808 · selfTapped:1810 · wonBattleThisTurn:1813 · selfEnteredThisTurn:1815 · attackedWithPower:1817 · subjectEnteredFree:1821 · enteredThisTurn:1826 · hasAura:1830 · olCrossed:1834 · underCount:1838 · opponentTurn:1840 · inExtraTurn:1842 · selfUnattackedThisTurn:1844 · firstAttackOnMe:1846 · shieldsBrokenThisTurn:1848 · playedFreeThisTurn:1850 · enteredByRevolution:1854 · usedThisTurn:1856 · chosenMatches:1858 · selfEnteredByAlt:1863 · selfHyper:1866 · selfHasWeapon:1868 · selfFirstTap:1870 · selfAttackCount:1871 · selfSealed:1876 · manaPutThisTurn:1878 · selfUntappedAtStart:1880 · firstTapThisTurn:1882

