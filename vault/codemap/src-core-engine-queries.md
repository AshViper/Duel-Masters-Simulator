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
- L655 **export** fn `canTapAbility`
- L665 **export** fn `tapAbilitySources`
- L673 **export** fn `gearsOn`
- L678 **export** fn `matchFace`
- L704 **export** interface `ActiveStatic`
- L711 **export** fn `activeStatics`
- L715 fn `activeStaticsImpl`
- L738 **export** fn `abilitiesIgnored`
- L748 fn `faceUpShieldsIgnored`
- L752 fn `turnIgnored`
- L766 fn `permanentIgnores`
- L777 **export** fn `spellEffectsIgnored`
- L784 fn `namedIgnored`
- L793 **export** fn `cardLabel`
- L810 **export** fn `shieldTriggerIgnored`
- L827 **export** fn `shieldTriggerLocked`
- L835 fn `ownerMatches`
- L839 fn `appliesToCreature`
- L849 fn `mergeKeywords`
- L868 **export** fn `keywords`
- L872 fn `keywordsImpl`
- L899 **export** fn `withoutAttackLocks`
- L905 **export** fn `ignoresAttackLocks`
- L909 **export** fn `power`
- L915 fn `staticPower`
- L925 fn `powerImpl`
- L951 **export** fn `foeCutCandidates`
- L955 **export** fn `breakerCount`
- L975 fn `justDiving`
- L982 **export** fn `isUntargetable`
- L998 **export** fn `cannotBeAttacked`
- L1004 **export** fn `oncePerTurnCostMods`
- L1025 **export** fn `effectiveCost`
- L1033 fn `effectiveCostImpl`
- L1133 fn `civFloor`
- L1138 **export** fn `evolveCount`
- L1143 fn `bestEvolveTotal`
- L1150 **export** fn `tapDiscount`
- L1156 **export** fn `usesHyperEnergy`
- L1168 **export** fn `sasageruCandidates`
- L1180 **export** fn `minimalSacrifice`
- L1195 **export** fn `playLimitReached`
- L1210 **export** fn `isAura`
- L1214 **export** fn `isCrossGear`
- L1219 **export** fn `isGrCard`
- L1224 **export** fn `canCross`
- L1234 **export** fn `openDeckTop`
- L1239 **export** fn `cannotLeaveNow`
- L1250 **export** fn `cuteness`
- L1256 **export** fn `cannotLose`
- L1266 **export** fn `handProtected`
- L1271 **export** fn `forcedAttackers`
- L1277 **export** const `sharesGraveSpellCiv`
- L1285 **export** fn `entryBlocked`
- L1305 **export** fn `useBlocked`
- L1325 **export** fn `freeCross`
- L1330 **export** fn `crossCost`
- L1343 **export** fn `crossPayment`
- L1353 **export** fn `playRestriction`
- L1402 **export** fn `isSummoningSick`
- L1411 **export** fn `canAttackWith`
- L1415 fn `canAttackWithImpl`
- L1438 **export** fn `attackTargets`
- L1447 fn `attackTargetsImpl`
- L1510 **export** fn `blockersFor`
- L1543 fn `wantsPermanent`
- L1547 **export** fn `targetCandidates`
- L1579 **export** fn `faceUpShieldCards`
- L1583 **export** fn `countQuantity`
- L1623 **export** fn `evalCondition`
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
not:1625 · and:1627 · or:1629 · compare:1631 · enteredRaceThisTurn:1638 · attackedThisTurn:1640 · linkedWith:1642 · extraTurnNow:1648 · selfIsEvolution:1650 · summonedThisTurn:1656 · otherBrokeThisTurn:1658 · castThisTurn:1660 · turnTally:1662 · chosenDistinctNames:1680 · didNot:1684 · leftBattleThisTurn:1686 · shieldLeftThisTurn:1688 · gravePutThisTurn:1690 · enteredFreeThisTurn:1692 · nthAttackThisTurn:1694 · enteredNamedThisTurn:1696 · firstAttackThisTurn:1698 · crossed:1700 · entry:1704 · godLinked:1713 · shieldForce:1715 · selfPower:1719 · paidWithRace:1724 · hadUnderCost:1726 · godLinkCount:1728 · selfMatches:1730 · attackingPlayer:1732 · shieldAddedThisTurn:1734 · discardedThisTurn:1736 · destroyedThisTurn:1738 · attackingCreature:1740 · abareAttack:1742 · firstOwnDestroyed:1746 · selfAttacking:1748 · civsInBattle:1750 · hostAlsoGear:1762 · otherEquipped:1766 · firstOfName:1768 · gearAttached:1770 · ownPowerLargest:1774 · underHas:1778 · chosenLostBattle:1780 · leftTapped:1782 · manaMoreThanFoe:1784 · soulKinds:1786 · chosenTotalCost:1788 · otherAwokeThisTurn:1790 · goingSecond:1792 · enteredLastOwnTurn:1794 · leftByFoeEffect:1796 · ownFirstTurn:1798 · sameNameCount:1800 · battleWinsThisTurn:1804 · brokeThisAttack:1806 · brokeShieldThisTurn:1808 · selfTapped:1810 · wonBattleThisTurn:1813 · selfEnteredThisTurn:1815 · attackedWithPower:1817 · subjectEnteredFree:1821 · enteredThisTurn:1826 · hasAura:1830 · olCrossed:1834 · underCount:1838 · opponentTurn:1840 · inExtraTurn:1842 · selfUnattackedThisTurn:1844 · firstAttackOnMe:1846 · shieldsBrokenThisTurn:1848 · playedFreeThisTurn:1850 · enteredByRevolution:1854 · usedThisTurn:1856 · chosenMatches:1858 · selfEnteredByAlt:1863 · selfHyper:1866 · selfHasWeapon:1868 · selfFirstTap:1870 · selfAttackCount:1871 · selfSealed:1876 · manaPutThisTurn:1878 · selfUntappedAtStart:1880 · firstTapThisTurn:1882

