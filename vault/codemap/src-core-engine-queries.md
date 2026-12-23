---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2302行）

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
- L1130 fn `civFloor`
- L1135 **export** fn `evolveCount`
- L1140 fn `bestEvolveTotal`
- L1147 **export** fn `tapDiscount`
- L1153 **export** fn `usesHyperEnergy`
- L1165 **export** fn `sasageruCandidates`
- L1177 **export** fn `minimalSacrifice`
- L1192 **export** fn `playLimitReached`
- L1207 **export** fn `isAura`
- L1211 **export** fn `isCrossGear`
- L1216 **export** fn `isGrCard`
- L1221 **export** fn `canCross`
- L1231 **export** fn `openDeckTop`
- L1236 **export** fn `cannotLeaveNow`
- L1247 **export** fn `cuteness`
- L1253 **export** fn `cannotLose`
- L1263 **export** fn `handProtected`
- L1268 **export** fn `forcedAttackers`
- L1274 **export** const `sharesGraveSpellCiv`
- L1282 **export** fn `entryBlocked`
- L1302 **export** fn `useBlocked`
- L1322 **export** fn `freeCross`
- L1327 **export** fn `crossCost`
- L1340 **export** fn `crossPayment`
- L1350 **export** fn `playRestriction`
- L1399 **export** fn `isSummoningSick`
- L1408 **export** fn `canAttackWith`
- L1412 fn `canAttackWithImpl`
- L1435 **export** fn `attackTargets`
- L1444 fn `attackTargetsImpl`
- L1507 **export** fn `blockersFor`
- L1540 fn `wantsPermanent`
- L1544 **export** fn `targetCandidates`
- L1576 **export** fn `faceUpShieldCards`
- L1580 **export** fn `countQuantity`
- L1620 **export** fn `evalCondition`
- L1891 fn `simpleSpec`
- L1896 **export** fn `multiEvolveSpec`
- L1901 **export** fn `evolveSourceCandidates`
- L1919 fn `slotsMatch`
- L1925 **export** fn `validEvolveSources`
- L1937 **export** fn `defaultEvolveSources`
- L1965 **export** fn `evolutionBases`
- L1987 fn `matchesEvolvesFrom`
- L1996 **export** fn `canBeEvolutionSource`
- L2010 **export** fn `choosePayment`
- L2018 **export** fn `untappedPaySources`
- L2026 **export** fn `manaNumber`
- L2032 **export** fn `payMana`
- L2088 fn `assignCivs`
- L2106 **export** fn `altCost`
- L2117 fn `altCostBase`
- L2144 **export** fn `altPayment`
- L2151 fn `spellUnpayable`
- L2155 **export** fn `altPlaysOf`
- L2172 **export** fn `altUsable`
- L2188 **export** fn `canPlayAlt`
- L2196 **export** fn `fushigiCandidates`
- L2200 **export** fn `canPlay`
- L2204 fn `canPlayImpl`
- L2225 **export** fn `untappedManaCount`
- L2230 **export** fn `resolvingSpells`
- L2237 **export** fn `handCards`
- L2244 **export** fn `zoneList`
- L2248 **export** fn `isIdle`
- L2252 **export** fn `instancesIn`
- L2257 **export** fn `swapOf`
- L2266 **export** fn `attackSwapCandidates`
- L2298 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1622 · and:1624 · or:1626 · compare:1628 · enteredRaceThisTurn:1635 · attackedThisTurn:1637 · linkedWith:1639 · extraTurnNow:1645 · selfIsEvolution:1647 · summonedThisTurn:1653 · otherBrokeThisTurn:1655 · castThisTurn:1657 · turnTally:1659 · chosenDistinctNames:1677 · didNot:1681 · leftBattleThisTurn:1683 · shieldLeftThisTurn:1685 · gravePutThisTurn:1687 · enteredFreeThisTurn:1689 · nthAttackThisTurn:1691 · enteredNamedThisTurn:1693 · firstAttackThisTurn:1695 · crossed:1697 · entry:1701 · godLinked:1710 · shieldForce:1712 · selfPower:1716 · paidWithRace:1721 · hadUnderCost:1723 · godLinkCount:1725 · selfMatches:1727 · attackingPlayer:1729 · shieldAddedThisTurn:1731 · discardedThisTurn:1733 · destroyedThisTurn:1735 · attackingCreature:1737 · abareAttack:1739 · firstOwnDestroyed:1743 · selfAttacking:1745 · civsInBattle:1747 · hostAlsoGear:1759 · otherEquipped:1763 · firstOfName:1765 · gearAttached:1767 · ownPowerLargest:1771 · underHas:1775 · chosenLostBattle:1777 · leftTapped:1779 · manaMoreThanFoe:1781 · soulKinds:1783 · chosenTotalCost:1785 · otherAwokeThisTurn:1787 · goingSecond:1789 · enteredLastOwnTurn:1791 · leftByFoeEffect:1793 · ownFirstTurn:1795 · sameNameCount:1797 · battleWinsThisTurn:1801 · brokeThisAttack:1803 · brokeShieldThisTurn:1805 · selfTapped:1807 · wonBattleThisTurn:1810 · selfEnteredThisTurn:1812 · attackedWithPower:1814 · subjectEnteredFree:1818 · enteredThisTurn:1823 · hasAura:1827 · olCrossed:1831 · underCount:1835 · opponentTurn:1837 · inExtraTurn:1839 · selfUnattackedThisTurn:1841 · firstAttackOnMe:1843 · shieldsBrokenThisTurn:1845 · playedFreeThisTurn:1847 · enteredByRevolution:1851 · usedThisTurn:1853 · chosenMatches:1855 · selfEnteredByAlt:1860 · selfHyper:1863 · selfHasWeapon:1865 · selfFirstTap:1867 · selfAttackCount:1868 · selfSealed:1873 · manaPutThisTurn:1875 · selfUntappedAtStart:1877 · firstTapThisTurn:1879

