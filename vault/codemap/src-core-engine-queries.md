---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2288行）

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
- L648 **export** fn `canTapAbility`
- L658 **export** fn `tapAbilitySources`
- L666 **export** fn `gearsOn`
- L671 **export** fn `matchFace`
- L697 **export** interface `ActiveStatic`
- L704 **export** fn `activeStatics`
- L708 fn `activeStaticsImpl`
- L731 **export** fn `abilitiesIgnored`
- L741 fn `faceUpShieldsIgnored`
- L745 fn `turnIgnored`
- L759 fn `permanentIgnores`
- L770 **export** fn `spellEffectsIgnored`
- L777 fn `namedIgnored`
- L786 **export** fn `cardLabel`
- L803 **export** fn `shieldTriggerIgnored`
- L820 **export** fn `shieldTriggerLocked`
- L828 fn `ownerMatches`
- L832 fn `appliesToCreature`
- L842 fn `mergeKeywords`
- L861 **export** fn `keywords`
- L865 fn `keywordsImpl`
- L892 **export** fn `withoutAttackLocks`
- L898 **export** fn `ignoresAttackLocks`
- L902 **export** fn `power`
- L908 fn `staticPower`
- L918 fn `powerImpl`
- L944 **export** fn `foeCutCandidates`
- L948 **export** fn `breakerCount`
- L968 fn `justDiving`
- L975 **export** fn `isUntargetable`
- L991 **export** fn `cannotBeAttacked`
- L997 **export** fn `oncePerTurnCostMods`
- L1018 **export** fn `effectiveCost`
- L1026 fn `effectiveCostImpl`
- L1123 fn `civFloor`
- L1128 **export** fn `evolveCount`
- L1133 fn `bestEvolveTotal`
- L1140 **export** fn `tapDiscount`
- L1146 **export** fn `usesHyperEnergy`
- L1158 **export** fn `sasageruCandidates`
- L1170 **export** fn `minimalSacrifice`
- L1185 **export** fn `playLimitReached`
- L1200 **export** fn `isAura`
- L1204 **export** fn `isCrossGear`
- L1209 **export** fn `isGrCard`
- L1214 **export** fn `canCross`
- L1224 **export** fn `openDeckTop`
- L1229 **export** fn `cannotLeaveNow`
- L1240 **export** fn `cannotLose`
- L1250 **export** fn `handProtected`
- L1255 **export** fn `forcedAttackers`
- L1261 **export** const `sharesGraveSpellCiv`
- L1269 **export** fn `entryBlocked`
- L1289 **export** fn `useBlocked`
- L1309 **export** fn `freeCross`
- L1314 **export** fn `crossCost`
- L1327 **export** fn `crossPayment`
- L1337 **export** fn `playRestriction`
- L1386 **export** fn `isSummoningSick`
- L1395 **export** fn `canAttackWith`
- L1399 fn `canAttackWithImpl`
- L1422 **export** fn `attackTargets`
- L1431 fn `attackTargetsImpl`
- L1494 **export** fn `blockersFor`
- L1527 fn `wantsPermanent`
- L1531 **export** fn `targetCandidates`
- L1563 **export** fn `faceUpShieldCards`
- L1567 **export** fn `countQuantity`
- L1607 **export** fn `evalCondition`
- L1877 fn `simpleSpec`
- L1882 **export** fn `multiEvolveSpec`
- L1887 **export** fn `evolveSourceCandidates`
- L1905 fn `slotsMatch`
- L1911 **export** fn `validEvolveSources`
- L1923 **export** fn `defaultEvolveSources`
- L1951 **export** fn `evolutionBases`
- L1973 fn `matchesEvolvesFrom`
- L1982 **export** fn `canBeEvolutionSource`
- L1996 **export** fn `choosePayment`
- L2004 **export** fn `untappedPaySources`
- L2012 **export** fn `manaNumber`
- L2018 **export** fn `payMana`
- L2074 fn `assignCivs`
- L2092 **export** fn `altCost`
- L2103 fn `altCostBase`
- L2130 **export** fn `altPayment`
- L2137 fn `spellUnpayable`
- L2141 **export** fn `altPlaysOf`
- L2158 **export** fn `altUsable`
- L2174 **export** fn `canPlayAlt`
- L2182 **export** fn `fushigiCandidates`
- L2186 **export** fn `canPlay`
- L2190 fn `canPlayImpl`
- L2211 **export** fn `untappedManaCount`
- L2216 **export** fn `resolvingSpells`
- L2223 **export** fn `handCards`
- L2230 **export** fn `zoneList`
- L2234 **export** fn `isIdle`
- L2238 **export** fn `instancesIn`
- L2243 **export** fn `swapOf`
- L2252 **export** fn `attackSwapCandidates`
- L2284 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1609 · and:1611 · or:1613 · compare:1615 · enteredRaceThisTurn:1622 · attackedThisTurn:1624 · linkedWith:1626 · extraTurnNow:1632 · selfIsEvolution:1634 · summonedThisTurn:1640 · otherBrokeThisTurn:1642 · castThisTurn:1644 · turnTally:1646 · chosenDistinctNames:1664 · didNot:1668 · leftBattleThisTurn:1670 · shieldLeftThisTurn:1672 · gravePutThisTurn:1674 · enteredFreeThisTurn:1676 · nthAttackThisTurn:1678 · enteredNamedThisTurn:1680 · firstAttackThisTurn:1682 · crossed:1684 · entry:1688 · godLinked:1697 · shieldForce:1699 · selfPower:1703 · paidWithRace:1708 · hadUnderCost:1710 · godLinkCount:1712 · selfMatches:1714 · attackingPlayer:1716 · shieldAddedThisTurn:1718 · discardedThisTurn:1720 · destroyedThisTurn:1722 · attackingCreature:1724 · abareAttack:1726 · firstOwnDestroyed:1730 · selfAttacking:1732 · civsInBattle:1734 · hostAlsoGear:1746 · otherEquipped:1750 · firstOfName:1752 · gearAttached:1754 · ownPowerLargest:1758 · underHas:1762 · chosenLostBattle:1764 · leftTapped:1766 · manaMoreThanFoe:1768 · soulKinds:1770 · chosenTotalCost:1772 · otherAwokeThisTurn:1774 · goingSecond:1776 · enteredLastOwnTurn:1778 · leftByFoeEffect:1780 · ownFirstTurn:1782 · sameNameCount:1784 · battleWinsThisTurn:1788 · brokeThisAttack:1790 · brokeShieldThisTurn:1792 · selfTapped:1794 · wonBattleThisTurn:1797 · selfEnteredThisTurn:1799 · attackedWithPower:1801 · subjectEnteredFree:1805 · enteredThisTurn:1810 · hasAura:1814 · olCrossed:1818 · underCount:1822 · opponentTurn:1824 · inExtraTurn:1826 · selfUnattackedThisTurn:1828 · firstAttackOnMe:1830 · shieldsBrokenThisTurn:1832 · playedFreeThisTurn:1834 · enteredByRevolution:1838 · usedThisTurn:1840 · chosenMatches:1842 · selfEnteredByAlt:1846 · selfHyper:1849 · selfHasWeapon:1851 · selfFirstTap:1853 · selfAttackCount:1854 · selfSealed:1859 · manaPutThisTurn:1861 · selfUntappedAtStart:1863 · firstTapThisTurn:1865

